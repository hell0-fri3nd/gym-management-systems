type TestPerson = {
  name: string;
  email: string;
  contactNumber: string;
};

/** A person nobody else has. Saved rows stay in the database, so every run needs a new one. */
export const createTestPerson = (label: string): TestPerson => {
  const digits = `${Date.now()}${Math.floor(Math.random() * 1000)}`.slice(-9);
  const letters = [...digits].map((digit) => String.fromCharCode(97 + Number(digit))).join('');

  return {
    name: `Test ${label} ${letters}`,
    email: `test.${letters}@example.com`,
    contactNumber: `08${digits}`,
  };
};
