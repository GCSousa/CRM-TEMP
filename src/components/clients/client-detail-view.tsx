"use client";

import * as React from "react";
import type { ClientWithDetails, User } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User as UserIcon, Building, Phone, Mail, MapPin, Edit, Trash2 } from "lucide-react";
import { ClientFormDialog } from "./client-form-dialog";
import { DeleteClientAlert } from "./delete-client-alert";

export function ClientDetailView({ client, users }: { client: ClientWithDetails; users: User[] }) {
  const [isFormOpen, setFormOpen] = React.useState(false);
  const [isAlertOpen, setAlertOpen] = React.useState(false);

  return (
    <>
      <div className="space-y-6">
          <div className="flex justify-between items-start">
              <div>
                  <h1 className="text-3xl font-bold tracking-tight text-foreground">{client.nomeFantasia}</h1>
                  <p className="mt-1 text-muted-foreground">{client.razaoSocial}</p>
              </div>
              <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setFormOpen(true)}><Edit className="mr-2" size={16} /> Editar</Button>
                  <Button variant="destructive" onClick={() => setAlertOpen(true)}><Trash2 className="mr-2" size={16} /> Excluir</Button>
              </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Informações da Empresa</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 text-sm">
                        <div className="flex items-start"><Building className="mr-3 mt-1 text-muted-foreground flex-shrink-0" size={16} /><strong className="w-32 flex-shrink-0">Razão Social:</strong> <span>{client.razaoSocial}</span></div>
                        <div className="flex items-start"><Building className="mr-3 mt-1 text-muted-foreground flex-shrink-0" size={16} /><strong className="w-32 flex-shrink-0">Nome Fantasia:</strong> <span>{client.nomeFantasia}</span></div>
                        <div className="flex items-start"><UserIcon className="mr-3 mt-1 text-muted-foreground flex-shrink-0" size={16} /><strong className="w-32 flex-shrink-0">CPF/CNPJ:</strong> <span>{client.cpfCnpj}</span></div>
                        <div className="flex items-start"><MapPin className="mr-3 mt-1 text-muted-foreground flex-shrink-0" size={16} /><strong className="w-32 flex-shrink-0">Endereço:</strong> <span>{client.endereco}</span></div>
                        <div className="flex items-start"><Phone className="mr-3 mt-1 text-muted-foreground flex-shrink-0" size={16} /><strong className="w-32 flex-shrink-0">Telefone:</strong> <span>{client.telefone}</span></div>
                        <div className="flex items-start"><Mail className="mr-3 mt-1 text-muted-foreground flex-shrink-0" size={16} /><strong className="w-32 flex-shrink-0">E-mail:</strong> <span>{client.email}</span></div>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Responsáveis</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                        {client.responsaveis.map((r, index) => (
                            <div key={index} className="p-4 border rounded-md bg-muted/20">
                                <p className="font-semibold">{r.nome} - <span className="font-normal text-muted-foreground">{r.cargo}</span></p>
                                {r.email && <p className="text-sm text-muted-foreground mt-1">E-mail: {r.email}</p>}
                                {r.telefone && <p className="text-sm text-muted-foreground">Telefone: {r.telefone}</p>}
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>
            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Atribuição</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 text-sm">
                        <p><strong>Vendedor:</strong> {client.vendedorResponsavel?.name ?? 'N/A'}</p>
                        <p><strong>Representante:</strong> {client.representanteVinculado?.name ?? 'N/A'}</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Observações</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">{client.observacoes || 'Nenhuma observação.'}</p>
                    </CardContent>
                </Card>
            </div>
          </div>
      </div>
      <ClientFormDialog
        open={isFormOpen}
        onOpenChange={setFormOpen}
        users={users}
        client={client}
      />
      <DeleteClientAlert
        open={isAlertOpen}
        onOpenChange={setAlertOpen}
        client={client}
      />
    </>
  );
}
