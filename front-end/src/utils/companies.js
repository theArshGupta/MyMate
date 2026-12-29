import { COMPANIES } from "../constants/companies";

export function getCompanies(experts) {
  const companies = new Map();
  for (const name of COMPANIES) {
    const key = name.toLowerCase();
    companies.set(key, {
      name,
      logo: "/" + key + ".png",
      to: "/?target=" + encodeURIComponent(name) + "#experts",
    });
  }
  for (const expert of experts) {
    const key = expert.company.toLowerCase();
    const company = companies.get(key) || { name: expert.company };
    if (!company.to?.startsWith("/book/")) {
      company.to = "/book/" + expert.id;
      companies.set(key, company);
    }
  }
  return Array.from(companies.values());
}
