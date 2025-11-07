
export const verifyWebsiteExists = (companyName: string): Promise<boolean> => {
  return new Promise(resolve => {
    // Simulate network delay
    setTimeout(() => {
      // Simple pseudo-random logic for demonstration
      const hash = companyName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      resolve(hash % 3 !== 0); // ~66% chance of having a website
    }, 500 + Math.random() * 1000);
  });
};
