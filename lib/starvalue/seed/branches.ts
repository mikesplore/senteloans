import type { Branch } from "../types"

export function seedBranches(): Branch[] {
  return [
    {
      id: "br-nrb",
      name: "Westlands HQ",
      county: "Nairobi",
      address: "Delta Corner, Waiyaki Way, Westlands",
      code: "NRB-01",
      targetMonthlyKES: 2400000,
    },
    {
      id: "br-msa",
      name: "Mombasa CBD",
      county: "Mombasa",
      address: "Moi Avenue, Mombasa Island",
      code: "MSA-02",
      targetMonthlyKES: 1500000,
    },
    {
      id: "br-ksm",
      name: "Kisumu Milimani",
      county: "Kisumu",
      address: "Oginga Odinga Street, Kisumu",
      code: "KSM-03",
      targetMonthlyKES: 1200000,
    },
    {
      id: "br-nkr",
      name: "Nakuru Central",
      county: "Nakuru",
      address: "Kenyatta Avenue, Nakuru",
      code: "NKR-04",
      targetMonthlyKES: 1100000,
    },
    {
      id: "br-eld",
      name: "Eldoret Town",
      county: "Uasin Gishu",
      address: "Uganda Road, Eldoret",
      code: "ELD-05",
      targetMonthlyKES: 950000,
    },
  ]
}
