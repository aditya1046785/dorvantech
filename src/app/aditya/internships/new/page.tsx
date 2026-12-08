import { requireOwner } from "@/lib/auth";
import { VacancyForm } from "@/components/admin/VacancyForm";
export default async function NewVacancy() {
  await requireOwner();
  return <><h1>Add a vacancy</h1><VacancyForm/></>;
}
