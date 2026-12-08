import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { ForbiddenError, UnauthorizedError, requireRole } from "@/lib/authorization";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
  TableFrame,
} from "@/components/ui/table";
import { AvatarTile } from "@/components/avatar-tile";
import { Page } from "@/components/page";
import { PageHero } from "@/components/page-hero";

import { CreateUserDialog } from "./create-user-dialog";
import { UserRowActions } from "./user-row-actions";

export default async function UsuariosPage() {
  const session = await auth();

  // Defense in depth alongside src/proxy.ts (spec §5) — this page rejects on
  // its own even if it were ever reachable through a route the middleware
  // doesn't know about.
  try {
    requireRole(session, "super");
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      redirect("/login");
    }
    if (error instanceof ForbiddenError) {
      redirect("/");
    }
    throw error;
  }

  const users = await prisma.user.findMany({ orderBy: { createdAt: "asc" } });

  return (
    <Page>
      <PageHero
        title="Usuarios"
        description="Solo el Super Usuario puede editar esta sección."
        actions={<CreateUserDialog />}
      />
      <div className="flex flex-col gap-6">
        <TableFrame>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Correo electrónico</TableHead>
                <TableHead>Rol</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <AvatarTile name={user.name} />
                      <span className="font-semibold">{user.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>
                    <Badge variant={user.role === "super" ? "ink" : "secondary"}>
                      {user.role === "super" ? "Super Usuario" : "Usuario Normal"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={user.active ? "success" : "danger"}>
                      {user.active ? "Activo" : "Inactivo"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <UserRowActions
                      user={{
                        id: user.id,
                        name: user.name,
                        email: user.email,
                        role: user.role,
                        active: user.active,
                      }}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableFrame>
      </div>
    </Page>
  );
}
