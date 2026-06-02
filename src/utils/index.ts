export const formatDate = (value: string) => {
  return new Date(value).toLocaleDateString("es-ES", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

export const noop = () => {
  return undefined;
};

export { cn } from "./cn";
