import { getStore } from "@netlify/blobs";
import { handle } from "../lib/votes.mjs";

export default (req) => handle(req, getStore({ name: "votes-usa-2027", consistency: "strong" }));

export const config = { path: "/api/votes" };
