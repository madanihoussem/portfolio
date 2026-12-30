import { cache } from "react";
import { prisma } from "@/lib/prisma";

/** Lu une seule fois par visite, même si plusieurs composants l'utilisent. */
export const getContact = cache(() => prisma.contact.findFirst());
