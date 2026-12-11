"use client";

import { collection, deleteDoc, doc, getDoc, getDocs, orderBy, query, serverTimestamp, setDoc, writeBatch } from "firebase/firestore";
import type { Company, Project } from "@/content/types";
import { demoCompany } from "@/content/demo";
import { getDb } from "./firebase";
import { projectDocId } from "./project-id";

// All Firestore access. Visitors can only fetch a project by its exact ID (see firestore.rules);
// listing, creating and editing need the admin account.

/** Drop undefined fields (Firestore rejects them) without touching sentinels like serverTimestamp(). */
function clean<T>(v: T): T {
  if (Array.isArray(v)) return v.map(clean) as T;
  if (v && typeof v === "object" && Object.getPrototypeOf(v) === Object.prototype) {
    return Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => [k, clean(x)])) as T;
  }
  return v;
}

// ---- Public ----

export async function fetchCompany(): Promise<Company> {
  try {
    const snap = await getDoc(doc(getDb(), "settings", "company"));
    return snap.exists() ? { ...demoCompany, ...(snap.data() as Partial<Company>) } : demoCompany;
  } catch {
    return demoCompany;
  }
}

/** The project behind a link, or null if the link/PIN is wrong. */
export async function fetchProject(token: string, pin?: string): Promise<Project | null> {
  const id = await projectDocId(token, pin);
  try {
    const snap = await getDoc(doc(getDb(), "projects", id));
    return snap.exists() ? ({ ...(snap.data() as Project), id } as Project) : null;
  } catch (e) {
    if ((e as { code?: string }).code === "permission-denied") return null;
    throw e;
  }
}

// ---- Admin ----

export async function listProjects(): Promise<Project[]> {
  const snap = await getDocs(query(collection(getDb(), "projects"), orderBy("updatedAt", "desc")));
  return snap.docs.map((d) => ({ ...(d.data() as Project), id: d.id }));
}

export async function getProject(id: string): Promise<Project | null> {
  const snap = await getDoc(doc(getDb(), "projects", id));
  return snap.exists() ? ({ ...(snap.data() as Project), id: snap.id } as Project) : null;
}

/**
 * Save a project. The document ID follows the link token and PIN, so changing either moves the
 * project to a new ID (old links stop working). Returns the ID it now lives under.
 */
export async function saveProject(p: Project): Promise<string> {
  const db = getDb();
  const id = await projectDocId(p.linkToken, p.pin);
  const { id: oldId, ...data } = p;
  const body = clean({ ...data, pin: p.pin || undefined, updatedAt: serverTimestamp(), createdAt: p.createdAt ?? serverTimestamp() });
  if (oldId && oldId !== id) {
    const batch = writeBatch(db);
    batch.set(doc(db, "projects", id), body);
    batch.delete(doc(db, "projects", oldId));
    await batch.commit();
  } else {
    await setDoc(doc(db, "projects", id), body);
  }
  return id;
}

export const deleteProject = (id: string) => deleteDoc(doc(getDb(), "projects", id));

export async function getCompany(): Promise<Company> {
  const snap = await getDoc(doc(getDb(), "settings", "company"));
  return snap.exists() ? { ...demoCompany, ...(snap.data() as Partial<Company>) } : demoCompany;
}

export const saveCompany = (c: Company) => setDoc(doc(getDb(), "settings", "company"), clean(c));
