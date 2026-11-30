import { createFileRoute } from "@tanstack/react-router";
import { EditMyInfoPage } from "../../../pages/members/edit-my-info-page";

export const Route = createFileRoute("/_authenticated/mypage/edit")({ component: EditMyInfoPage });
