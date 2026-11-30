import { MyPage } from "../../views/member/my-page";
import { PersistenceBoundary } from "../providers";

export default function Page() {
  return <PersistenceBoundary><MyPage /></PersistenceBoundary>;
}
