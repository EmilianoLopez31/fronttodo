const EmptyState = ({ message }: { message: string }) => {
  return (
    <div style={{ padding: 24, textAlign: "center", color: "#444" }}>
      <p>{message}</p>
    </div>
  );
};

export default EmptyState;
