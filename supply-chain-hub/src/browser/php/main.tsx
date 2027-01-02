/** The PHP and MariaDB edition: built by scripts/php.ts into php/dist. */
import "./strict";
import type { ReactNode } from "react";
import AdminLayout from "@/app/[locale]/admin/layout";
import AdminList from "@/app/[locale]/admin/page";
import Categories from "@/app/[locale]/admin/categories/page";
import EditCategory from "@/app/[locale]/admin/categories/[id]/page";
import EditItem from "@/app/[locale]/admin/items/[slug]/page";
import NewItem from "@/app/[locale]/admin/items/new/page";
import Login from "@/app/[locale]/admin/login/page";
import Sources from "@/app/[locale]/admin/sources/page";
import EditSource from "@/app/[locale]/admin/sources/[id]/page";
import { type Page, start } from "../app";
import { call } from "./rpc";

const admin = (Content: (props: any) => Promise<ReactNode>): Page => ({ Page: (props) => <AdminLayout params={props.params}><Content {...props} /></AdminLayout> });
navigator.sendBeacon = (_url, slug) => { call("view", slug).catch(() => {}); return true; };
start({
  pages: {
    admin: admin(AdminList), "admin/login": admin(Login), "admin/items/new": admin(NewItem), "admin/items/*": admin(EditItem),
    "admin/categories": admin(Categories), "admin/categories/*": admin(EditCategory), "admin/sources": admin(Sources), "admin/sources/*": admin(EditSource),
  },
  api: { "/api/admin/items": async (r) => Response.json(await call("adminFind", new URL(r.url).searchParams.get("q") ?? "")) },
});
