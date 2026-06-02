const ErrorMessage = ({ message }: { message: string }) => {
  return (
    <div style={{ padding: 16, color: "#b90808", backgroundColor: "#fdecea", borderRadius: 8 }}>
      <p>{message}</p>
    </div>
  );
};

export default ErrorMessage;
