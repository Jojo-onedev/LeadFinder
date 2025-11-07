
import { Company, CompanyStatus } from "../types";

export const parseCsv = (csvContent: string): Company[] => {
    const lines = csvContent.trim().split('\n');
    const header = lines[0].split(',').map(h => h.trim());
    const companies: Company[] = [];

    const nameIndex = header.indexOf('nom_entreprise');
    const emailIndex = header.indexOf('email');
    const cityIndex = header.indexOf('ville');

    if (nameIndex === -1 || emailIndex === -1 || cityIndex === -1) {
        throw new Error("CSV header must contain 'nom_entreprise', 'email', and 'ville'");
    }

    for (let i = 1; i < lines.length; i++) {
        const data = lines[i].split(',');
        if(data.length >= header.length) {
            companies.push({
                id: `csv-${Date.now()}-${i}`,
                name: data[nameIndex].trim(),
                email: data[emailIndex].trim(),
                city: data[cityIndex].trim(),
                industry: 'N/A',
                hasWebsite: null,
                status: CompanyStatus.Nouveau,
            });
        }
    }
    return companies;
}
