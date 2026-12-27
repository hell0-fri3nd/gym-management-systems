type CustomFormMessageProps = {
  message: string;
};

const CustomFormMessage = ({ message }: CustomFormMessageProps) => (
  <p role="alert" className="text-sm text-destructive">
    {message}
  </p>
);

export default CustomFormMessage;
