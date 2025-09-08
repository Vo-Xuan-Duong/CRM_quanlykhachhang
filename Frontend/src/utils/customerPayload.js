export function normalizeCustomerPayload(input = {}) {
  const [day, month, year] = input.dateOfBirth.split("-");
  // const formattedDate = `${year}-${month}-${day}`;
  const formattedDate = `${day}-${month}-${year}`;

  return {
    fullName: input.name?.trim() ?? "",        // required
    phone: input.phone?.trim() ?? "",              // required
    email: (input.email?.trim()),
    birthDate: formattedDate ,
    gender: input.gender || "",                
    address: (input.address ? input.address : " "),
    note: (input.note ? input.note : ""),
    
  };
}