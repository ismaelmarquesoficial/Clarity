export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('pt-BR').format(date);
};

export const getCurrentDateInput = (): string => {
  return new Date().toISOString().split('T')[0];
};