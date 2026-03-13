"use client";

import * as React from "react";
import type { Commissionable, CommissionGroup, User } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PlusCircle, Trash2, Edit, User as UserIcon, UserPlus } from "lucide-react";
import { CommissionableFormDialog } from "./commissionable-form-dialog";
import { CommissionGroupFormDialog } from "./commission-group-form-dialog";
import { deleteCommissionable, deleteCommissionGroup } from "@/app/actions/commissionActions";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";

interface CommissionsViewProps {
  commissionables: Commissionable[];
  groups: CommissionGroup[];
  users: User[];
}

export function CommissionsView({ commissionables, groups, users }: CommissionsViewProps) {
  const { toast } = useToast();
  const [isComDialogOpen, setComDialogOpen] = React.useState(false);
  const [isGroupDialogOpen, setGroupDialogOpen] = React.useState(false);
  const [selectedCom, setSelectedCom] = React.useState<Commissionable | undefined>(undefined);
  const [selectedGroup, setSelectedGroup] = React.useState<CommissionGroup | undefined>(undefined);

  const handleDeleteCom = async (id: string) => {
    if (confirm("Tem certeza que deseja excluir este comissionável?")) {
      const result = await deleteCommissionable(id);
      if (result.success) toast({ title: result.message });
    }
  };

  const handleDeleteGroup = async (id: string) => {
    if (confirm("Tem certeza que deseja excluir este grupo?")) {
      const result = await deleteCommissionGroup(id);
      if (result.success) toast({ title: result.message });
    }
  };

  const formatCurrency = (val: number) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  return (
    <Tabs defaultValue="commissionables" className="w-full">
      <div className="flex justify-between items-center mb-4">
        <TabsList>
          <TabsTrigger value="commissionables">Pessoas Comissionáveis</TabsTrigger>
          <TabsTrigger value="groups">Grupos de Comissões</TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value="commissionables">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Comissionáveis</CardTitle>
              <CardDescription>Gerencie as regras de comissão individuais.</CardDescription>
            </div>
            <Button onClick={() => { setSelectedCom(undefined); setComDialogOpen(true); }}>
              <PlusCircle className="mr-2 h-4 w-4" /> Novo Comissionável
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead className="text-right">Porcentagem (%)</TableHead>
                  <TableHead className="text-right">Custo Fixo</TableHead>
                  <TableHead className="text-right w-[100px]">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {commissionables.map((com) => (
                  <TableRow key={com.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        {com.type === 'interno' ? <UserIcon size={14} className="text-primary"/> : <UserPlus size={14} className="text-blue-500"/>}
                        {com.name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="capitalize">{com.type}</Badge>
                    </TableCell>
                    <TableCell className="text-right">{com.percentage}%</TableCell>
                    <TableCell className="text-right">{formatCurrency(com.fixedCost)}</TableCell>
                    <TableCell className="text-right flex gap-2">
                      <Button variant="ghost" size="icon" onClick={() => { setSelectedCom(com); setComDialogOpen(true); }}><Edit className="h-4 w-4" /></Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteCom(com.id)} className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
                {commissionables.length === 0 && <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Nenhum comissionável cadastrado.</TableCell></TableRow>}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="groups">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Grupos</CardTitle>
              <CardDescription>Agrupamentos de comissionáveis para aplicação rápida.</CardDescription>
            </div>
            <Button onClick={() => { setSelectedGroup(undefined); setGroupDialogOpen(true); }}>
              <PlusCircle className="mr-2 h-4 w-4" /> Novo Grupo
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome do Grupo</TableHead>
                  <TableHead>Integrantes</TableHead>
                  <TableHead className="text-right w-[100px]">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {groups.map((group) => {
                  const groupComs = commissionables.filter(c => group.commissionableIds.includes(c.id));
                  return (
                    <TableRow key={group.id}>
                      <TableCell className="font-medium">{group.name}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {groupComs.map(c => c.name).join(", ")}
                      </TableCell>
                      <TableCell className="text-right flex gap-2">
                        <Button variant="ghost" size="icon" onClick={() => { setSelectedGroup(group); setGroupDialogOpen(true); }}><Edit className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteGroup(group.id)} className="text-destructive"><Trash2 className="h-4 w-4" /></Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {groups.length === 0 && <TableRow><TableCell colSpan={3} className="text-center py-8 text-muted-foreground">Nenhum grupo cadastrado.</TableCell></TableRow>}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </TabsContent>

      <CommissionableFormDialog open={isComDialogOpen} onOpenChange={setComDialogOpen} commissionable={selectedCom} users={users} />
      <CommissionGroupFormDialog open={isGroupDialogOpen} onOpenChange={setGroupDialogOpen} group={selectedGroup} allCommissionables={commissionables} />
    </Tabs>
  );
}
