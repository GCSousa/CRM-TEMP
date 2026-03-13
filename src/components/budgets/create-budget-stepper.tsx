
"use client";

import * as React from "react";
import { useForm, FormProvider, useFieldArray, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";

import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import type { Client, User, Recipe, Product, Service, Tax, TaxGroup, Expense, BudgetItem, UserRole, Commissionable, CommissionGroup, PaymentTerm } from "@/lib/types";
import { createBudgetSchema, type CreateBudgetSchema } from "@/app/actions/schema";
import { createBudget } from "@/app/actions/budgetActions";

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Check, PlusCircle, Trash2, Import, UserPlus, Package, Landmark, CalendarClock, Briefcase, TrendingUp, Target, Download, ChevronLeft, ChevronRight, Percent, Zap, Settings2, Calculator, Wallet, Wrench } from "lucide-react";
import { NativeDateInput } from "../ui/native-date-input";
import { ClientFormDialog } from "../clients/client-form-dialog";
import { CommissionableFormDialog } from "../commissions/commissionable-form-dialog";
import { CommissionGroupFormDialog } from "../commissions/commission-group-form-dialog";
import { PaymentTermFormDialog } from "../deadlines/payment-term-form-dialog";
import { Badge } from "../ui/badge";
import { Carousel, CarouselContent, CarouselItem } from "@/components/ui/carousel";
import { ScrollArea } from "@/components/ui/scroll-area";

const STEPS = [
    { id: 1, name: 'Dados Gerais', icon: Briefcase },
    { id: 2, name: 'Itens & Receita', icon: Package },
    { id: 3, name: 'Comissões', icon: Percent },
    { id: 4, name: 'Fiscal & Prazo', icon: Landmark },
    { id: 5, name: 'Revisão Final', icon: Check }
];

interface CreateBudgetStepperProps {
    userRole: UserRole;
    clients: Client[];
    users: User[];
    recipes: Recipe[];
    products: Product[];
    services: Service[];
    expenses: Expense[];
    commissionables: Commissionable[];
    commissionGroups: CommissionGroup[];
    taxes: Tax[];
    taxGroups: TaxGroup[];
    paymentTerms: PaymentTerm[];
    defaultDiscount?: number;
    defaultMargin?: number;
}

export function CreateBudgetStepper({
    userRole,
    clients,
    users,
    recipes,
    products,
    services,
    expenses,
    commissionables,
    commissionGroups,
    taxes: allTaxes,
    taxGroups,
    paymentTerms,
    defaultDiscount = 0,
    defaultMargin = 20
}: CreateBudgetStepperProps) {
    const router = useRouter();
    const { toast } = useToast();
    const [currentStep, setCurrentStep] = React.useState(1);
    const [isPending, startTransition] = React.useTransition();
    const [selectedRecipeId, setSelectedRecipeId] = React.useState<string | undefined>(undefined);

    const [isClientModalOpen, setIsClientFormOpen] = React.useState(false);
    const [isComModalOpen, setIsComFormOpen] = React.useState(false);
    const [isGroupModalOpen, setIsGroupFormOpen] = React.useState(false);
    const [isTermModalOpen, setIsTermFormOpen] = React.useState(false);

    const [mounted, setMounted] = React.useState(false);

    const methods = useForm<CreateBudgetSchema>({
        resolver: zodResolver(createBudgetSchema),
        defaultValues: {
            title: "",
            description: "",
            internalNotes: "",
            clientId: "",
            items: [],
            taxes: [],
            commissions: [],
            paymentTermId: undefined,
            salespersonId: "",
            estimatorId: "",
            deliveryDate: undefined,
            discount: defaultDiscount,
            margin: defaultMargin,
            probability: 100,
            tags: [],
        },
    });

    const { fields: itemFields, append: appendItem, remove: removeItem, replace: replaceItems } = useFieldArray({ control: methods.control, name: "items" });
    const { fields: taxFields, replace: replaceTaxes } = useFieldArray({ control: methods.control, name: "taxes" });
    const { fields: commissionFields, replace: replaceCommissions, remove: removeCommission } = useFieldArray({ control: methods.control, name: "commissions" });

    const watchedItems = useWatch({ control: methods.control, name: 'items' }) || [];
    const watchedTaxes = useWatch({ control: methods.control, name: 'taxes' }) || [];
    const watchedCommissions = useWatch({ control: methods.control, name: 'commissions' }) || [];
    const watchedPaymentTermId = useWatch({ control: methods.control, name: 'paymentTermId' });
    const watchedDiscount = Number(useWatch({ control: methods.control, name: 'discount' })) || 0;
    const watchedMargin = Number(useWatch({ control: methods.control, name: 'margin' })) || 0;

    // Sincronização Inicial de Margem e Desconto
    React.useEffect(() => {
        if (!mounted) {
            setMounted(true);
            methods.setValue('margin', defaultMargin);
            methods.setValue('discount', defaultDiscount);
        }
    }, [defaultMargin, defaultDiscount, methods, mounted]);

    // LÓGICA DE SERVIÇOS DERIVADOS: Sincronização em tempo real
    React.useEffect(() => {
        if (!mounted) return;

        let updated = false;
        const newItems = [...watchedItems];

        watchedItems.forEach((item, index) => {
            if (!item || item.type !== 'Serviço') return;

            const serviceDef = services.find(s => s.name === item.description && s.serviceType === 'derivado');
            if (!serviceDef || !serviceDef.percentage) return;

            const baseServices = watchedItems.filter(i => {
                if (!i || i.type !== 'Serviço' || i.id === item.id) return false;

                if (serviceDef.derivedFromServiceIds && serviceDef.derivedFromServiceIds.length > 0) {
                    const iDef = services.find(s => s.name === i.description);
                    return iDef && serviceDef.derivedFromServiceIds.includes(iDef.id);
                }

                const iDef = services.find(s => s.name === i.description);
                return iDef && iDef.serviceType === 'padrão';
            });

            const baseTotal = baseServices.reduce((sum, i) => sum + (Number(i.quantity) * Number(i.unitPrice)), 0);
            const calculatedPrice = (baseTotal * (serviceDef.percentage / 100)) / (Number(item.quantity) || 1);

            if (Math.abs(item.unitPrice - calculatedPrice) > 0.01) {
                newItems[index] = { ...item, unitPrice: Number(calculatedPrice.toFixed(2)) };
                updated = true;
            }
        });

        if (updated) {
            replaceItems(newItems);
        }
    }, [watchedItems, services, replaceItems, mounted]);

    const totals = React.useMemo(() => {
        const subP = watchedItems.filter(i => i?.type === 'Produto').reduce((sum, item) => sum + ((item?.quantity || 0) * (item?.unitPrice || 0)), 0);
        const subS = watchedItems.filter(i => i?.type === 'Serviço').reduce((sum, item) => sum + ((item?.quantity || 0) * (item?.unitPrice || 0)), 0);
        const subE = watchedItems.filter(i => i?.type === 'Despesa').reduce((sum, item) => sum + ((item?.quantity || 0) * (item?.unitPrice || 0)), 0);
        const totalBase = subP + subS + subE;

        const taxTotal = watchedTaxes.reduce((sum, tax) => sum + (totalBase * ((tax?.percentage || 0) / 100)), 0);
        const commissionTotal = watchedCommissions.reduce((sum, com) => sum + (totalBase * ((com?.percentage || 0) / 100)) + Number(com?.fixedCost || 0), 0);

        const selectedTerm = paymentTerms.find(t => t.id === watchedPaymentTermId);
        const impactPct = selectedTerm?.installments.reduce((sum: number, i: any) => sum + i.percentage, 0) || 0;
        const impactVal = totalBase * (impactPct / 100);

        const baseValueForMargin = totalBase + taxTotal + impactVal;
        const marginAmount = baseValueForMargin * (watchedMargin / 100);

        const valueBeforeDiscount = baseValueForMargin + marginAmount;
        const discountAmount = valueBeforeDiscount * (watchedDiscount / 100);
        const finalTotal = valueBeforeDiscount - discountAmount;

        // Fator Global de Rateio (Venda Líquida / Base de Custo)
        const factor = totalBase > 0 ? finalTotal / totalBase : 1;

        return {
            subP, subS, subE,
            totalBase,
            taxTotal,
            commissionTotal,
            marginAmount,
            discountAmount,
            finalTotal,
            finalP: subP * factor,
            finalS: subS * factor,
            finalE: subE * factor
        };
    }, [watchedItems, watchedTaxes, watchedCommissions, watchedPaymentTermId, watchedDiscount, watchedMargin, paymentTerms]);

    const handleImportRecipe = () => {
        if (!selectedRecipeId) return;
        const recipe = recipes.find(r => r.id === selectedRecipeId);
        if (!recipe) return;

        const newItems: BudgetItem[] = recipe.items.map(ri => {
            let name = "Item Desconhecido";
            let price = 0;
            let cost = 0;
            let ncm = "";
            let cfop = "";
            let serviceCode = "";

            if (ri.itemType === 'Produto') {
                const p = products.find(prod => prod.id === ri.itemId);
                name = p?.name || name;
                price = p?.price || 0; // Produtos usam preço de venda
                cost = p?.cost || 0;
                ncm = p?.ncm || "";
                cfop = p?.cfop || "";
            } else if (ri.itemType === 'Serviço') {
                const s = services.find(serv => serv.id === ri.itemId);
                name = s?.name || name;
                cost = s?.cost || 0;
                price = s?.cost || 0; // Serviços iniciam com o custo HH base, sem markup automático
                serviceCode = s?.serviceCode || "";
            } else if (ri.itemType === 'Despesa') {
                const e = expenses.find(exp => exp.id === ri.itemId);
                name = e?.name || name;
                cost = e?.cost || 0;
                price = e?.cost || 0;
            }

            return {
                id: `item-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
                type: ri.itemType as any,
                description: name,
                quantity: ri.quantity,
                unitPrice: price,
                unitCost: cost,
                ncm,
                cfop,
                serviceCode
            };
        });

        replaceItems([...watchedItems, ...newItems]);
        setSelectedRecipeId(undefined);
        toast({ title: "Receita Aplicada", description: `${newItems.length} itens adicionados.` });
    };

    const handleApplyTaxGroup = (groupId: string) => {
        const group = taxGroups.find(g => g.id === groupId);
        if (!group) return;
        const taxesToApply = allTaxes.filter(t => group.taxIds.includes(t.id));
        replaceTaxes(taxesToApply.map(t => ({ id: t.id, name: t.name, percentage: t.percentage })));
    };

    const handleApplyCommissionGroup = (groupId: string) => {
        const group = commissionGroups.find(g => g.id === groupId);
        if (!group) return;
        const comsToApply = commissionables.filter(c => group.commissionableIds.includes(c.id));
        replaceCommissions(comsToApply.map(c => ({ id: c.id, name: c.name, percentage: c.percentage, fixedCost: c.fixedCost })));
    };

    const onSubmit = (values: CreateBudgetSchema) => {
        startTransition(async () => {
            const result = await createBudget(values);
            if (result.success) {
                toast({ title: "Orçamento Salvo!", description: "A proposta técnica foi gerada com sucesso." });
                router.push("/budgets");
            } else {
                toast({ variant: "destructive", title: "Erro", description: result.message });
            }
        });
    };

    const handleNext = async () => {
        let fieldsToValidate: (keyof CreateBudgetSchema)[] = [];
        if (currentStep === 1) fieldsToValidate = ['title', 'clientId', 'salespersonId', 'estimatorId'];
        if (currentStep === 2 && watchedItems.length === 0) {
            toast({ variant: "destructive", title: "Erro", description: "Adicione pelo menos um item." });
            return;
        }
        const isValid = fieldsToValidate.length > 0 ? await methods.trigger(fieldsToValidate) : true;
        if (isValid && currentStep < STEPS.length) setCurrentStep(currentStep + 1);
    };

    const formatBRL = (val: number) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

    if (!mounted) return null;

    const isAdmin = userRole === 'administrador';

    return (
        <div className="relative grid grid-cols-1 xl:grid-cols-12 gap-8 items-start pb-32 xl:pb-0">
            <Card className="xl:col-span-9 border-none shadow-2xl bg-card overflow-hidden">
                <CardHeader className="bg-muted/30 border-b p-4 sm:p-6">
                    <Carousel className="w-full" opts={{ dragFree: true }}>
                        <CarouselContent className="flex items-center -ml-4">
                            {STEPS.map((step, index) => (
                                <CarouselItem key={step.id} className="pl-4 basis-auto">
                                    <div className="flex items-center gap-4">
                                        <div
                                            onClick={() => currentStep > step.id && setCurrentStep(step.id)}
                                            className={cn(
                                                "flex flex-col items-center cursor-pointer transition-all duration-300",
                                                currentStep === step.id ? "scale-105" : "opacity-40"
                                            )}
                                        >
                                            <div className={cn(
                                                "h-10 w-10 sm:h-12 sm:w-12 rounded-2xl flex items-center justify-center shadow-lg transition-colors",
                                                currentStep >= step.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                                            )}>
                                                {currentStep > step.id ? <Check size={18} className="stroke-[3px]" /> : <step.icon size={18} />}
                                            </div>
                                            <p className="text-[9px] font-black uppercase tracking-widest mt-2 whitespace-nowrap">{step.name}</p>
                                        </div>
                                        {index < STEPS.length - 1 && <div className={cn("h-1 w-8 sm:w-12 rounded-full -mt-4", currentStep > step.id ? "bg-primary" : "bg-muted")} />}
                                    </div>
                                </CarouselItem>
                            ))}
                        </CarouselContent>
                    </Carousel>
                </CardHeader>

                <CardContent className="py-6 sm:py-10 px-4 sm:px-12 min-h-[500px]">
                    <FormProvider {...methods}>
                        <form onSubmit={methods.handleSubmit(onSubmit)}>
                            {currentStep === 1 && (
                                <div className="space-y-8 max-w-4xl mx-auto">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <FormField control={methods.control} name="clientId" render={({ field }) => (
                                            <FormItem>
                                                <div className="flex items-center justify-between"><FormLabel className="text-xs font-black uppercase tracking-widest text-muted-foreground">Cliente</FormLabel>
                                                    <Button type="button" variant="link" size="sm" className="h-auto p-0 text-primary font-bold" onClick={() => setIsClientFormOpen(true)}>
                                                        <UserPlus className="mr-1 h-3 w-3" /> Cadastro Rápido
                                                    </Button>
                                                </div>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl><SelectTrigger className="h-12 border-primary/10 bg-muted/20"><SelectValue placeholder="Selecione o Cliente..." /></SelectTrigger></FormControl>
                                                    <SelectContent>{clients.map((client) => (<SelectItem key={client.id} value={client.id}>{client.nomeFantasia}</SelectItem>))}</SelectContent>
                                                </Select><FormMessage /></FormItem>
                                        )} />
                                        <FormField control={methods.control} name="title" render={({ field }) => (
                                            <FormItem><FormLabel className="text-xs font-black uppercase tracking-widest text-muted-foreground">Título do Orçamento</FormLabel><FormControl><Input className="h-12 border-primary/10 bg-muted/20" placeholder="Ex: Upgrade CLP CODA" {...field} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <FormField control={methods.control} name="salespersonId" render={({ field }) => (
                                            <FormItem><FormLabel className="text-xs font-black uppercase tracking-widest text-muted-foreground">Vendedor Responsável</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger className="h-12 border-primary/10 bg-muted/20"><SelectValue placeholder="Selecione..." /></SelectTrigger></FormControl>
                                                    <SelectContent>{users.filter(u => u.role === 'vendedor' || u.role === 'administrador' || u.role === 'representante').map(u => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}</SelectContent>
                                                </Select><FormMessage /></FormItem>
                                        )} />
                                        <FormField control={methods.control} name="estimatorId" render={({ field }) => (
                                            <FormItem><FormLabel className="text-xs font-black uppercase tracking-widest text-muted-foreground">Orçamentista</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger className="h-12 border-primary/10 bg-muted/20"><SelectValue placeholder="Selecione..." /></SelectTrigger></FormControl>
                                                    <SelectContent>{users.filter(u => u.role === 'orcamentista' || u.role === 'administrador').map(u => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}</SelectContent>
                                                </Select><FormMessage /></FormItem>
                                        )} />
                                    </div>

                                    <div className="space-y-3">
                                        <FormLabel className="text-xs font-black uppercase tracking-widest text-muted-foreground">Escopo do Serviço</FormLabel>
                                        <FormField control={methods.control} name="description" render={({ field }) => (
                                            <FormControl><Textarea placeholder="Descreva os detalhes técnicos da proposta CODA AUTOMAÇÃO..." className="min-h-[150px] border-primary/10 bg-muted/20 resize-none" {...field} /></FormControl>
                                        )} />
                                    </div>
                                </div>
                            )}

                            {currentStep === 2 && (
                                <div className="space-y-8 max-w-5xl mx-auto">
                                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 p-4 sm:p-6 border-2 border-dashed rounded-3xl bg-muted/10">
                                        <Select onValueChange={setSelectedRecipeId} value={selectedRecipeId}>
                                            <SelectTrigger className="h-12 flex-1 bg-background border-primary/20"><SelectValue placeholder="Importar Receita Técnica CODA" /></SelectTrigger>
                                            <SelectContent>{recipes.map(r => (<SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>))}</SelectContent>
                                        </Select>
                                        <Button type="button" variant="secondary" className="h-12 px-8" onClick={handleImportRecipe} disabled={!selectedRecipeId}>
                                            <Import className="mr-2 h-4 w-4" /> Aplicar Receita
                                        </Button>
                                    </div>

                                    {['Produto', 'Serviço', 'Despesa'].map(type => (
                                        <Card key={type} className="border-primary/5 shadow-sm overflow-hidden">
                                            <CardHeader className="flex flex-row items-center justify-between bg-muted/20 py-3 px-4 sm:px-6">
                                                <div className="flex items-center gap-3">
                                                    <Badge variant="outline" className="bg-background">{type}s</Badge>
                                                </div>
                                                <Button type="button" size="sm" variant="ghost" onClick={() => appendItem({ id: `new-${Date.now()}-${Math.random()}`, type: type as any, description: "", quantity: 1, unitPrice: 0, unitCost: 0 })} className="h-8 text-primary hover:bg-primary/5">
                                                    <PlusCircle className="mr-2 h-3.5 w-3.5" /> Incluir {type}
                                                </Button>
                                            </CardHeader>
                                            <CardContent className="p-0">
                                                <div className="overflow-x-auto">
                                                    <Table>
                                                        <TableHeader className="bg-muted/10">
                                                            <TableRow>
                                                                <TableHead className="px-4 sm:px-6 text-[10px] font-black uppercase whitespace-nowrap">Descrição</TableHead>
                                                                <TableHead className="w-24 text-[10px] font-black uppercase text-center">Qtd</TableHead>
                                                                <TableHead className="w-40 text-[10px] font-black uppercase text-right">Valor Unitário</TableHead>
                                                                <TableHead className="w-12"></TableHead>
                                                            </TableRow>
                                                        </TableHeader>
                                                        <TableBody>
                                                            {itemFields.map((field, index) => {
                                                                const item = watchedItems[index];
                                                                if (item?.type !== type) return null;

                                                                const isDerived = type === 'Serviço' && services.some(s => s.name === item.description && s.serviceType === 'derivado');

                                                                return (
                                                                    <TableRow key={field.id} className="hover:bg-muted/5 transition-colors">
                                                                        <TableCell className="px-4 sm:px-6 py-3">
                                                                            <Input {...methods.register(`items.${index}.description`)} className="bg-transparent border-none focus-visible:ring-0 p-0 font-bold h-7" placeholder="Descreva o item..." />
                                                                        </TableCell>
                                                                        <TableCell className="py-3"><Input type="number" {...methods.register(`items.${index}.quantity`)} className="h-8 text-center bg-muted/30 border-none" /></TableCell>
                                                                        <TableCell className="py-3">
                                                                            <div className="relative">
                                                                                <Input
                                                                                    type="number"
                                                                                    step="0.01"
                                                                                    {...methods.register(`items.${index}.unitPrice`)}
                                                                                    disabled={isDerived}
                                                                                    className={cn(
                                                                                        "h-8 text-right border-none font-bold text-primary",
                                                                                        isDerived ? "bg-primary/10 cursor-not-allowed" : "bg-primary/5"
                                                                                    )}
                                                                                />
                                                                                {isDerived && <Badge variant="secondary" className="absolute -top-4 right-0 text-[7px] h-3 px-1 uppercase">Calculado</Badge>}
                                                                            </div>
                                                                        </TableCell>
                                                                        <TableCell className="py-3 pr-4 sm:pr-6"><Button type="button" variant="ghost" size="icon" onClick={() => removeItem(index)} className="h-8 w-8 text-muted-foreground hover:text-destructive"><Trash2 size={14} /></Button></TableCell>
                                                                    </TableRow>
                                                                )
                                                            })}
                                                        </TableBody>
                                                    </Table>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            )}

                            {currentStep === 3 && (
                                <div className="max-w-2xl mx-auto space-y-8">
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <FormLabel className="text-xs font-black uppercase tracking-widest text-muted-foreground">Vincular Regras de Comissionamento</FormLabel>
                                            {isAdmin && (
                                                <div className="flex gap-2">
                                                    <Button type="button" variant="link" size="sm" className="h-auto p-0 text-primary font-bold" onClick={() => setIsComFormOpen(true)}>
                                                        <PlusCircle className="mr-1 h-3 w-3" /> Novo Comissionável
                                                    </Button>
                                                    <span className="text-muted-foreground opacity-20">|</span>
                                                    <Button type="button" variant="link" size="sm" className="h-auto p-0 text-primary font-bold" onClick={() => setIsGroupFormOpen(true)}>
                                                        <Settings2 className="mr-1 h-3 w-3" /> Novo Grupo
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                        <Select onValueChange={handleApplyCommissionGroup}>
                                            <SelectTrigger className="h-12"><SelectValue placeholder="Escolha um grupo..." /></SelectTrigger>
                                            <SelectContent>{commissionGroups.map(g => <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>)}</SelectContent>
                                        </Select>
                                    </div>
                                    <Card className="border-primary/10 shadow-lg overflow-hidden">
                                        <CardHeader className="bg-muted/20 py-3"><CardTitle className="text-xs font-black uppercase">Intervenientes</CardTitle></CardHeader>
                                        <CardContent className="p-0">
                                            <div className="overflow-x-auto">
                                                <Table>
                                                    <TableHeader className="bg-muted/10">
                                                        <TableRow>
                                                            <TableHead className="text-[10px] font-black uppercase px-4 sm:px-6">Beneficiário</TableHead>
                                                            <TableHead className="text-right text-[10px] font-black uppercase">Comissão (%)</TableHead>
                                                            <TableHead className="text-right text-[10px] font-black uppercase">Valor Fixo</TableHead>
                                                            <TableHead className="w-12"></TableHead>
                                                        </TableRow>
                                                    </TableHeader>
                                                    <TableBody>
                                                        {commissionFields.map((field, index) => (
                                                            <TableRow key={field.id}>
                                                                <TableCell className="font-bold text-sm px-4 sm:px-6">{watchedCommissions[index]?.name}</TableCell>
                                                                <TableCell className="text-right font-bold text-primary">{watchedCommissions[index]?.percentage}%</TableCell>
                                                                <TableCell className="text-right font-bold">{formatBRL(watchedCommissions[index]?.fixedCost || 0)}</TableCell>
                                                                <TableCell className="pr-4 sm:pr-6"><Button type="button" variant="ghost" size="icon" onClick={() => removeCommission(index)} className="hover:text-destructive"><Trash2 size={14} /></Button></TableCell>
                                                            </TableRow>
                                                        ))}
                                                        {commissionFields.length === 0 && <TableRow><TableCell colSpan={4} className="text-center py-10 text-muted-foreground italic text-sm">Sem comissões cadastradas.</TableCell></TableRow>}
                                                    </TableBody>
                                                </Table>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </div>
                            )}

                            {currentStep === 4 && (
                                <div className="max-w-2xl mx-auto space-y-10">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="space-y-4">
                                            <FormLabel className="text-xs font-black uppercase tracking-widest text-muted-foreground">Configuração Tributária</FormLabel>
                                            <Select onValueChange={handleApplyTaxGroup}>
                                                <SelectTrigger className="h-12"><SelectValue placeholder="Aplicar Impostos" /></SelectTrigger>
                                                <SelectContent>{taxGroups.map(g => <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>)}</SelectContent>
                                            </Select>
                                            <div className="space-y-2 mt-4">
                                                {taxFields.map((field, idx) => (
                                                    <div key={field.id} className="flex justify-between items-center p-3 rounded-xl border border-primary/5 bg-muted/20">
                                                        <span className="text-[10px] font-black uppercase">{watchedTaxes[idx]?.name}</span>
                                                        <Badge variant="secondary" className="font-black text-[10px]">{watchedTaxes[idx]?.percentage}%</Badge>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <FormField control={methods.control} name="paymentTermId" render={({ field }) => (
                                                <FormItem>
                                                    <div className="flex items-center justify-between">
                                                        <FormLabel className="text-xs font-black uppercase tracking-widest text-muted-foreground">Prazo de Pagamento</FormLabel>
                                                        {isAdmin && (
                                                            <Button type="button" variant="link" size="sm" className="h-auto p-0 text-primary font-bold" onClick={() => setIsTermFormOpen(true)}>
                                                                <CalendarClock className="mr-1 h-3 w-3" /> Novo Prazo
                                                            </Button>
                                                        )}
                                                    </div>
                                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                        <FormControl><SelectTrigger className="h-12 border-primary/10 bg-muted/20"><SelectValue placeholder="Selecione..." /></SelectTrigger></FormControl>
                                                        <SelectContent>{paymentTerms.map(t => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent>
                                                    </Select><FormMessage /></FormItem>
                                            )} />
                                            <FormField control={methods.control} name="deliveryDate" render={({ field }) => (
                                                <FormItem className="flex flex-col"><FormLabel className="text-xs font-black uppercase tracking-widest text-muted-foreground">Previsão de Conclusão</FormLabel>
                                                    <NativeDateInput value={field.value} onChange={(iso: string | undefined) => field.onChange(iso)} className="h-12 border-primary/10 bg-muted/20" />
                                                </FormItem>
                                            )} />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {currentStep === 5 && (
                                <div className="max-w-5xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                    <div className="text-center space-y-3">
                                        <h2 className="text-2xl sm:text-4xl font-black tracking-tighter">Resumo Comercial</h2>
                                        <p className="text-muted-foreground font-medium max-w-2xl mx-auto">Confira os valores finais antes de gerar a proposta CODA AUTOMAÇÃO.</p>
                                    </div>

                                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                                        <div className="lg:col-span-2 space-y-8">
                                            <Card className="border-none shadow-2xl bg-background overflow-hidden">
                                                <div className="bg-foreground text-background p-4 sm:p-6 flex justify-between items-center">
                                                    <div className="flex items-center gap-3">
                                                        <Target className="h-5 w-5 text-primary" />
                                                        <h3 className="font-black uppercase tracking-widest text-sm">Visão do Faturamento</h3>
                                                    </div>
                                                    <Badge variant="outline" className="border-primary/20 text-primary uppercase font-black text-[9px]">Análise de Venda</Badge>
                                                </div>
                                                <CardContent className="p-4 sm:p-8 space-y-10">
                                                    <div className="p-4 sm:p-8 rounded-[2rem] border-2 border-dashed border-muted bg-muted/5 space-y-5">
                                                        <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground text-center mb-6">Composição Financeira</h4>
                                                        <div className="flex justify-between items-center text-sm font-bold"><span className="text-muted-foreground uppercase text-[10px]">Total de Itens (Base)</span><span>{formatBRL(totals.totalBase)}</span></div>
                                                        <div className="flex justify-between items-center text-sm"><span className="text-muted-foreground">(+) Encargos Fiscais</span><span className="font-mono text-muted-foreground/60">{formatBRL(totals.taxTotal)}</span></div>

                                                        {watchedMargin > 0 && (
                                                            <div className="flex justify-between items-center text-sm text-primary font-black">
                                                                <span className="uppercase text-[10px]">(+) Markup Adicional</span>
                                                                <span>{formatBRL(totals.marginAmount)}</span>
                                                            </div>
                                                        )}

                                                        {totals.discountAmount > 0 && (
                                                            <div className="flex justify-between items-center text-sm text-destructive font-black">
                                                                <span className="uppercase text-[10px]">(-) Desconto Aplicado</span>
                                                                <span>-{formatBRL(totals.discountAmount)}</span>
                                                            </div>
                                                        )}

                                                        <div className="border-t-2 border-muted pt-8 mt-4 flex flex-col sm:flex-row justify-between items-center gap-4">
                                                            <span className="text-lg font-black text-foreground uppercase tracking-tighter">Valor Líquido CODA</span>
                                                            <span className="text-3xl sm:text-5xl font-black text-primary tracking-tighter">{formatBRL(totals.finalTotal)}</span>
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </div>

                                        <div className="space-y-6 w-full">
                                            <Card className="border-none shadow-xl bg-card overflow-hidden">
                                                <CardHeader className="bg-muted/30 py-4"><CardTitle className="text-[10px] font-black uppercase tracking-widest text-primary">Ajustes de Markup</CardTitle></CardHeader>
                                                <CardContent className="p-6 space-y-8">
                                                    <FormField control={methods.control} name="margin" render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel className="text-[10px] font-bold uppercase text-muted-foreground">Margem de Lucro (%)</FormLabel>
                                                            <FormControl><Input type="number" step="0.1" {...field} className="h-12 text-lg font-black text-center border-primary/20 rounded-2xl bg-primary/5" /></FormControl>
                                                        </FormItem>
                                                    )} />

                                                    <FormField control={methods.control} name="discount" render={({ field }) => (
                                                        <FormItem>
                                                            <FormLabel className="text-[10px] font-bold uppercase text-muted-foreground">Conceder Desconto (%)</FormLabel>
                                                            <FormControl><Input type="number" step="0.1" {...field} className="h-12 text-lg font-black text-center border-primary/20 rounded-2xl bg-destructive/5" /></FormControl>
                                                        </FormItem>
                                                    )} />

                                                    <Button
                                                        type="button"
                                                        className="w-full h-16 text-lg font-black uppercase tracking-tighter shadow-2xl shadow-primary/30 btn-hover-effect rounded-2xl"
                                                        onClick={methods.handleSubmit(onSubmit)}
                                                        disabled={isPending}
                                                    >
                                                        {isPending ? "Processando..." : "Gerar OS / Orçamento"}
                                                    </Button>
                                                </CardContent>
                                            </Card>

                                            <Button variant="outline" className="w-full h-12 rounded-xl font-bold border-primary/10"><Download className="mr-2 h-4 w-4" /> Prévia PDF</Button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </form>
                    </FormProvider>
                </CardContent>

                <CardFooter className="flex justify-between p-4 sm:p-8 bg-muted/30 border-t items-center mt-auto">
                    <Button type="button" variant="ghost" onClick={() => currentStep > 1 && setCurrentStep(stepId => stepId - 1)} disabled={currentStep === 1 || isPending} className="font-bold gap-2 rounded-xl h-11">
                        <ChevronLeft size={18} /> Anterior
                    </Button>
                    <div className="text-[10px] font-black uppercase text-muted-foreground tracking-[0.2em] hidden sm:block">Fase {currentStep} / {STEPS.length}</div>
                    {currentStep < STEPS.length ? (
                        <Button type="button" onClick={handleNext} disabled={isPending} className="font-black uppercase tracking-tighter gap-2 min-w-[120px] rounded-xl shadow-lg h-11 px-8">
                            Próximo <ChevronRight size={18} />
                        </Button>
                    ) : <div className="w-[120px]" />}
                </CardFooter>
            </Card>

            <aside className="fixed bottom-0 left-0 right-0 z-50 xl:relative xl:col-span-3 xl:sticky xl:top-8 animate-in slide-in-from-right duration-500">
                <Card className="border-none shadow-[0_-10px_40px_rgba(0,0,0,0.1)] xl:shadow-2xl bg-foreground text-background overflow-hidden rounded-t-[2rem] xl:rounded-[2rem]">
                    <CardHeader className="bg-primary p-4 xl:p-6">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <Calculator className="h-5 w-5 text-white" />
                                <CardTitle className="text-sm font-black uppercase tracking-widest text-white">Cockpit Real-time</CardTitle>
                            </div>
                            <Badge variant="outline" className="border-white/20 text-white text-[8px] uppercase">Demonstração</Badge>
                        </div>
                    </CardHeader>
                    <ScrollArea className="max-h-[60vh] xl:max-h-none">
                        <CardContent className="p-4 xl:p-6 space-y-6">
                            <div className="space-y-3">
                                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-primary">01. Custos Base (Itens)</p>
                                <div className="grid gap-2">
                                    <div className="flex justify-between items-center text-xs">
                                        <div className="flex items-center gap-2 opacity-60"><Package size={12} /> <span>Produtos</span></div>
                                        <span className="font-bold">{formatBRL(totals.subP)}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs">
                                        <div className="flex items-center gap-2 opacity-60"><Wrench size={12} /> <span>Serviços</span></div>
                                        <span className="font-bold">{formatBRL(totals.subS)}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs">
                                        <div className="flex items-center gap-2 opacity-60"><Wallet size={12} /> <span>Despesas</span></div>
                                        <span className="font-bold">{formatBRL(totals.subE)}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3 border-t border-white/5 pt-4">
                                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-primary">02. Encargos & Markup</p>
                                <div className="grid gap-2">
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="opacity-60">Impostos</span>
                                        <span className="font-bold text-orange-400">{formatBRL(totals.taxTotal)}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="opacity-60">Comissões</span>
                                        <span className="font-bold text-orange-400">{formatBRL(totals.commissionTotal)}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="opacity-60">Margem ({watchedMargin}%)</span>
                                        <span className="font-bold text-green-400">{formatBRL(totals.marginAmount)}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3 border-t border-white/5 pt-4">
                                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-primary">03. Valor de Venda Final</p>
                                <div className="grid gap-3">
                                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 group hover:bg-primary/10 transition-colors">
                                        <span className="text-[9px] font-black uppercase opacity-40 block mb-1">Produtos Final</span>
                                        <p className="text-lg font-black text-white leading-none">{formatBRL(totals.finalP)}</p>
                                    </div>
                                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 group hover:bg-primary/10 transition-colors">
                                        <span className="text-[9px] font-black uppercase opacity-40 block mb-1">Serviços Final</span>
                                        <p className="text-lg font-black text-white leading-none">{formatBRL(totals.finalS)}</p>
                                    </div>
                                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 group hover:bg-primary/10 transition-colors">
                                        <span className="text-[9px] font-black uppercase opacity-40 block mb-1">Despesas Final</span>
                                        <p className="text-lg font-black text-white leading-none">{formatBRL(totals.finalE)}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-4 border-t-2 border-primary/20">
                                <div className="flex justify-between items-end">
                                    <div>
                                        <p className="text-[8px] font-black uppercase tracking-widest text-primary mb-1">Total da Proposta</p>
                                        <p className="text-2xl font-black tracking-tighter text-white">{formatBRL(totals.finalTotal)}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[8px] font-black uppercase tracking-widest opacity-40 mb-1">Margem Real</p>
                                        <p className="text-xs font-bold text-green-400">+{watchedMargin}%</p>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </ScrollArea>
                </Card>
            </aside>

            <ClientFormDialog open={isClientModalOpen} onOpenChange={setIsClientFormOpen} users={users} />
            {isAdmin && (
                <>
                    <CommissionableFormDialog open={isComModalOpen} onOpenChange={setIsComFormOpen} users={users} />
                    <CommissionGroupFormDialog open={isGroupModalOpen} onOpenChange={setIsGroupFormOpen} allCommissionables={commissionables} />
                    <PaymentTermFormDialog open={isTermModalOpen} onOpenChange={setIsTermFormOpen} />
                </>
            )}
        </div>
    );
}
