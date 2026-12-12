export const getInitials = (name: string) =>
  name.trim().slice(0, 2).toUpperCase() || "OP";

const KEY_BYTES = 32;

export const generateMcpKey = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(KEY_BYTES));
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, "0"));
  return `vee_sk_${hex.join("")}`;
};
