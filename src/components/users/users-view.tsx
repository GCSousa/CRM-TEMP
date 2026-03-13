"use client";

import * as React from "react";
import type { User, UserRole } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MoreHorizontal, PlusCircle } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { UserFormDialog } from "./user-form-dialog";
import { DeleteUserAlert } from "./delete-user-alert";
import { cn } from "@/lib/utils";

interface UsersViewProps {
  initialUsers: User[];
}

const roleMap: Record<UserRole, { label: string; class: string }> = {
  administrador: { label: "Administrador", class: "bg-red-500/10 text-red-600 border-red-500/20" },
  orcamentista: { label: "Orçamentista", class: "bg-blue-500/10 text-blue-600 border-blue-500/20" },
  desenvolvedor: { label: "Desenvolvedor", class: "bg-purple-500/10 text-purple-600 border-purple-500/20" },
  vendedor: { label: "Vendedor", class: "bg-green-500/10 text-green-600 border-green-500/20" },
  representante: { label: "Representante", class: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" },
  usuario_padrao: { label: "Usuário Padrão", class: "bg-gray-500/10 text-gray-600 border-gray-500/20" },
  compras: { label: "Compras", class: "bg-orange-500/10 text-orange-600 border-orange-500/20" },
  financeiro: { label: "Financeiro", class: "bg-cyan-500/10 text-cyan-600 border-cyan-500/20" },
};

export function UsersView({ initialUsers }: UsersViewProps) {
  const [isFormOpen, setFormOpen] = React.useState(false);
  const [isAlertOpen, setAlertOpen] = React.useState(false);
  const [selectedUser, setSelectedUser] = React.useState<User | undefined>(undefined);

  const handleAddNew = () => {
    setSelectedUser(undefined);
    setFormOpen(true);
  };

  const handleEdit = (user: User) => {
    setSelectedUser(user);
    setFormOpen(true);
  };
  
  const handleDelete = (user: User) => {
    setSelectedUser(user);
    setAlertOpen(true);
  };

  const getInitials = (name: string) => {
    const names = name.split(' ');
    if (names.length > 1) {
      return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  }

  return (
    <>
      <div className="flex items-center justify-end">
        <Button onClick={handleAddNew}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Novo Usuário
        </Button>
      </div>
      <Card className="mt-4">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Função</TableHead>
                <TableHead className="text-right w-[100px]">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {initialUsers.length > 0 ? (
                initialUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={user.avatarUrl} alt={user.name} />
                          <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                        </Avatar>
                        <span>{user.name}</span>
                      </div>
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={cn("whitespace-nowrap", roleMap[user.role]?.class)}>
                        {roleMap[user.role]?.label || user.role}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                       <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <span className="sr-only">Abrir menu</span>
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Ações</DropdownMenuLabel>
                             <DropdownMenuItem onClick={() => handleEdit(user)}>Editar</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleDelete(user)} className="text-destructive focus:text-destructive focus:bg-destructive/10">
                              Excluir
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="h-24 text-center">
                    Nenhum usuário encontrado.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <UserFormDialog
        open={isFormOpen}
        onOpenChange={setFormOpen}
        user={selectedUser}
      />
      <DeleteUserAlert
        open={isAlertOpen}
        onOpenChange={setAlertOpen}
        user={selectedUser}
      />
    </>
  );
}