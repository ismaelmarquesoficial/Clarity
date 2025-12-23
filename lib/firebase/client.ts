
import { initializeApp, getApp, getApps } from "firebase/app";
import { 
    getAuth, 
    createUserWithEmailAndPassword as firebaseCreateUser, 
    signInWithEmailAndPassword as firebaseSignIn, 
    signOut as firebaseSignOut, 
    onAuthStateChanged as firebaseOnAuthStateChanged,
    deleteUser,
    User
} from "firebase/auth";
import { 
    getFirestore, 
    doc, 
    setDoc, 
    getDoc, 
    collection,
    query,
    where,
    getDocs,
    addDoc,
    updateDoc,
    deleteDoc,
    initializeFirestore,
    persistentLocalCache,
    persistentMultipleTabManager
} from "firebase/firestore";
import { UserProfile } from "../../types";

// Configuração do Firebase fornecida
const firebaseConfig = {
  apiKey: "AIzaSyDH_aS7QUvYhi3Mq5E4Ik__8zYe8fpucaQ",
  authDomain: "clarity-2a526.firebaseapp.com",
  projectId: "clarity-2a526",
  storageBucket: "clarity-2a526.firebasestorage.app",
  messagingSenderId: "367712687474",
  appId: "1:367712687474:web:046941f34ea2d5b6b7b9eb"
};

// Inicializa o App Principal
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Inicializa Serviços
const auth = getAuth(app);

// Inicializa Firestore com Persistência Offline e Cache Robusto
// Isso corrige erros de "Backend didn't respond" e "Client is offline"
const db = initializeFirestore(app, {
    localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager()
    })
});

// --- FUNÇÕES DE AUTENTICAÇÃO ---

export const onAuthStateChanged = (authInstance: any, callback: (user: User | null) => void) => {
    return firebaseOnAuthStateChanged(authInstance, callback);
};

export const signInWithEmailAndPassword = async (authInstance: any, email: string, pass: string) => {
    return firebaseSignIn(authInstance, email, pass);
};

export const signOut = async (authInstance: any) => {
    return firebaseSignOut(authInstance);
};

// --- FUNÇÕES DE REGISTRO E DADOS (REAL FIRESTORE) ---

/**
 * Cria um novo Tenant (Ótica) e o Usuário Admin vinculado a ele no Firestore.
 */
export const registerNewTenant = async (authInstance: any, data: { name: string, shopName: string, email: string, password: string }) => {
    let user: User | null = null;
    try {
        // 1. Criar Usuário no Firebase Auth
        const userCredential = await firebaseCreateUser(authInstance, data.email, data.password);
        user = userCredential.user;

        // 2. Gerar ID para o Tenant
        const tenantsRef = collection(db, "tenants");
        const newTenantRef = doc(tenantsRef); 

        // 3. Salvar dados da Ótica (Tenant)
        await setDoc(newTenantRef, {
            name: data.shopName,
            plan: 'BASIC', // Plano padrão para novos cadastros (Trial)
            status: 'active',
            ownerId: user.uid,
            createdAt: new Date().toISOString(),
            email: data.email
        });

        // 4. Salvar perfil do Usuário vinculado ao Tenant
        await setDoc(doc(db, "users", user.uid), {
            uid: user.uid,
            email: data.email,
            name: data.name,
            tenantId: newTenantRef.id, // Vínculo crucial
            role: 'tenant_admin',      // Quem cria a conta é o Admin da Ótica
            permissions: ['commercial', 'financial', 'management', 'settings'], // Admin tem tudo
            avatar: data.name.charAt(0).toUpperCase(),
            createdAt: new Date().toISOString(),
            status: 'active'
        });
        
        // 5. IMPORTANTE: Deslogar o usuário imediatamente.
        await firebaseSignOut(authInstance);

        return user;

    } catch (error: any) {
        console.error("Erro no registro:", error);
        if (user) {
            try { await deleteUser(user); } catch (deleteErr) { console.error("Rollback fail", deleteErr); }
        }
        if (error.code === 'permission-denied') {
            throw new Error("Erro de Permissão: O banco de dados recusou a gravação.");
        }
        throw error;
    }
};

/**
 * Busca o perfil do usuário no Firestore e enriquece com o nome da Ótica.
 */
export const getUserProfile = async (uid: string) => {
    try {
        const userDocRef = doc(db, "users", uid);
        const userSnap = await getDoc(userDocRef);

        if (!userSnap.exists()) return null;

        const userData = userSnap.data();
        let tenantName = 'Minha Ótica';

        if (userData.tenantId) {
            try {
                const tenantDocRef = doc(db, "tenants", userData.tenantId);
                const tenantSnap = await getDoc(tenantDocRef);
                if (tenantSnap.exists()) tenantName = tenantSnap.data().name;
            } catch (err) {
                console.warn("Tenant fetch error (offline?):", err);
                // Em offline, pode falhar se não estiver em cache, mas seguimos com o nome padrão
            }
        }

        return { ...userData, tenantName };
    } catch (error: any) {
        console.error("Erro ao buscar perfil:", error);
        if (error.code === 'permission-denied') {
            return { error: 'permission-denied' };
        }
        if (error.code === 'unavailable' || error.message.includes('offline')) {
             console.warn("Cliente offline, retornando null para perfil.");
        }
        return null;
    }
};

// --- FUNÇÕES DE GESTÃO DE EQUIPE ---

/**
 * Busca todos os usuários vinculados a um tenant específico.
 */
export const getTeamMembers = async (tenantId: string) => {
    try {
        const q = query(collection(db, "users"), where("tenantId", "==", tenantId));
        const querySnapshot = await getDocs(q);
        const users: UserProfile[] = [];
        querySnapshot.forEach((docSnapshot) => {
            const data = docSnapshot.data();
            // Garante que o UID esteja presente, usando o ID do documento como fallback se data.uid for nulo
            users.push({ ...data, uid: data.uid || docSnapshot.id } as UserProfile);
        });
        return users;
    } catch (error: any) {
        console.error("Erro ao buscar equipe:", error);
        throw error; 
    }
};

/**
 * Adiciona um membro à equipe criando um usuário REAL no Auth.
 * Usa uma instância secundária do App para não deslogar o admin atual.
 */
export const addTeamMember = async (tenantId: string, memberData: any) => {
    // Inicializa uma instância secundária para criar o usuário sem interferir na sessão atual
    let secondaryApp: any;
    try {
        secondaryApp = initializeApp(firebaseConfig, "SecondaryApp");
    } catch (e) {
        secondaryApp = getApp("SecondaryApp");
    }
    
    const secondaryAuth = getAuth(secondaryApp);

    try {
        // 1. Cria o usuário na autenticação (com senha)
        const userCredential = await firebaseCreateUser(secondaryAuth, memberData.email, memberData.password);
        const newUser = userCredential.user;
        
        // 2. Cria o documento no Firestore vinculado ao UID real
        await setDoc(doc(db, "users", newUser.uid), {
            uid: newUser.uid,
            tenantId: tenantId,
            name: memberData.name,
            email: memberData.email,
            role: memberData.role,
            permissions: memberData.permissions,
            avatar: memberData.name.charAt(0).toUpperCase(),
            createdAt: new Date().toISOString(),
            status: 'active'
        });

        // 3. Desloga a instância secundária para limpar a memória
        await firebaseSignOut(secondaryAuth);

        return newUser.uid;
    } catch (error: any) {
        console.error("Erro ao adicionar membro:", error);
        // Tenta limpar em caso de erro
        if (secondaryAuth.currentUser) await firebaseSignOut(secondaryAuth);
        
        if (error.code === 'auth/email-already-in-use') {
            throw new Error("Este email já está em uso por outro usuário.");
        }
        throw error;
    }
};

/**
 * Atualiza os dados de um membro da equipe.
 */
export const updateTeamMember = async (uid: string, data: any) => {
    try {
        const userRef = doc(db, "users", uid);
        await updateDoc(userRef, {
            name: data.name,
            role: data.role,
            permissions: data.permissions
            // Nota: Não atualizamos email/senha aqui, pois requer reautenticação do usuário alvo.
        });
    } catch (error) {
        console.error("Erro ao atualizar membro:", error);
        throw error;
    }
};

/**
 * Remove um membro da equipe (Exclusão Lógica e de Acesso).
 * Nota: Client-side SDK não permite deletar outro usuário do Auth. 
 * Removemos do Firestore, o que impede o login no app (devido às verificações de perfil).
 */
export const deleteTeamMember = async (uid: string) => {
    try {
        await deleteDoc(doc(db, "users", uid));
    } catch (error) {
        console.error("Erro ao excluir membro:", error);
        throw error;
    }
};

// Exporta instâncias e funções
export { app, auth, db };
