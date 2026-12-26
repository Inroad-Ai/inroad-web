import { ProfileForm } from "@/components/composed/profile/ProfileForm";
import { PageHeader } from "@/components/ui/PageHeader";

export default function ProfilePage() {
  return (
    <>
      <PageHeader title="What Inroad knows" icon="user" />
      <ProfileForm />
    </>
  );
}
