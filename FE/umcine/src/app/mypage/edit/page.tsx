import { EditProfilePage } from "../../../views/member/edit-profile-page";
import { PersistenceBoundary } from "../../providers";

export default function Page() {
  return <PersistenceBoundary><EditProfilePage /></PersistenceBoundary>;
}
