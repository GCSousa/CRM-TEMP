"use client";

import * as React from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { upsertService } from "@/app/actions/serviceActions";
import { serviceSchema, type ServiceSchema } from "@/app/actions/schema";
import type { Service } from "@/lib/types";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

interface ServiceFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service?: Service;
  manHourCost: number;
  allServices: Service[];
}

export function ServiceFormDialog({ open, onOpenChange, service, manHourCost, allServices }: ServiceFormDialogProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = React.useTransition();
  const [baseServiceSelection, setBaseServiceSelection] = React.useState<'specific' | 'all'>('specific');
  
  const formTitle = service ? "Editar Serviço" : "Criar Novo Serviço";
  const formDescription = service ? "Atualize as horas técnicas do serviço CODA." : "Cadastre uma nova atividade técnica no catálogo da CODA AUTOMAÇÃO.";
  const formAction = service ? "Salvar Alterações" : "Criar Serviço";

  const form = useForm<ServiceSchema>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      id: undefined,
      name: "",
      description: "",
      cost: 0,
      unit: "horas",
      serviceType: "padrão",
      percentage: undefined,
      derivedFromServiceIds: [],
      serviceCode: "",
    },
  });

  const watchedUnit = useWatch({ control: form.control, name: "unit" });
  const watchedCost = useWatch({ control: form.control, name: "cost" });
  const watchedServiceType = useWatch({ control: form.control, name: "serviceType" });
  const [useManHour, setUseManHour] = React.useState(false);

  const showCostWarning = React.useMemo(() => {
    return watchedUnit === 'horas' && (watchedCost || 0) > 0 && (watchedCost || 0) < manHourCost;
  }, [watchedUnit, watchedCost, manHourCost]);

  React.useEffect(() => {
    if (open) {
      if (service) {
        form.reset({
          ...service,
          unit: service.unit || 'horas',
          serviceType: service.serviceType || 'padrão',
          percentage: service.percentage,
          derivedFromServiceIds: service.derivedFromServiceIds || [],
          serviceCode: service.serviceCode || "",
        });
        if (service.unit === 'horas' && service.cost === manHourCost) {
          setUseManHour(true);
        } else {
          setUseManHour(false);
        }
        
        const standardServices = allServices.filter(s => s.id !== service.id && s.serviceType !== 'derivado');
        const isBasedOnAll = service.derivedFromServiceIds && service.derivedFromServiceIds.length > 0 && service.derivedFromServiceIds.length === standardServices.length;
        setBaseServiceSelection(isBasedOnAll ? 'all' : 'specific');

      } else {
        form.reset({
          id: undefined,
          name: "",
          description: "",
          cost: 0,
          unit: "horas",
          serviceType: "padrão",
          percentage: undefined,
          derivedFromServiceIds: [],
          serviceCode: "",
        });
        setUseManHour(false);
        setBaseServiceSelection('specific');
      }
    }
  }, [service, form, open, manHourCost, allServices]);

  const onSubmit = (values: ServiceSchema) => {
    startTransition(async () => {
      const submissionData = { ...values };

      if (submissionData.serviceType === 'derivado' && baseServiceSelection === 'all') {
          submissionData.derivedFromServiceIds = allServices
              .filter(s => s.id !== service?.id && s.serviceType !== 'derivado')
              .map(s => s.id);
      }

      const result = await upsertService(submissionData);
      if (result.success) {
        toast({ title: "Sucesso!", description: result.message });
        onOpenChange(false);
      } else {
        toast({ variant: "destructive", title: "Erro", description: result.message });
      }
    });
  };

  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl max-h-[90vh] flex flex-col p-0 overflow-hidden border-none shadow-2xl">
        <DialogHeader className="p-6 shrink-0 border-b bg-muted/10">
          <DialogTitle className="text-xl font-black tracking-tight">{formTitle}</DialogTitle>
          <DialogDescription className="text-xs font-medium">{formDescription}</DialogDescription>
        </DialogHeader>
        
        <div className="flex-1 overflow-y-auto">
          <div className="p-6">
            <Form {...form}>
              <form id="service-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField control={form.control} name="name" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Nome do Serviço</FormLabel>
                      <FormControl><Input placeholder="Ex: Engenharia de Software CODA" className="h-11" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                )} />

                <div className="p-4 border rounded-xl bg-muted/20 space-y-4">
                    <FormField control={form.control} name="serviceCode" render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Código de Serviço LC 116/03</FormLabel>
                          <FormControl><Input {...field} placeholder="Ex: 01.01" className="h-10 font-mono text-sm" /></FormControl>
                          <FormMessage />
                        </FormItem>
                    )} />
                </div>
                
                <FormField control={form.control} name="description" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Descrição Técnica</FormLabel>
                      <FormControl><Textarea placeholder="Detalhamento técnico para proposta..." {...field} className="min-h-[100px] text-sm resize-none" /></FormControl>
                      <FormMessage />
                    </FormItem>
                )} />

                <FormField control={form.control} name="serviceType" render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Tipo de Serviço</FormLabel>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} defaultValue={field.value} value={field.value} className="flex space-x-4">
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="padrão" id="st-padrao" />
                          <Label htmlFor="st-padrao" className="text-xs font-bold cursor-pointer">Padrão</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="derivado" id="st-derivado" />
                          <Label htmlFor="st-derivado" className="text-xs font-bold cursor-pointer">Derivado (%)</Label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                {watchedServiceType === 'padrão' ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <FormField control={form.control} name="cost" render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Custo (R$)</FormLabel>
                              <FormControl><Input type="number" step="0.01" {...field} disabled={useManHour} className="h-11 font-bold" /></FormControl>
                              <FormMessage />
                            </FormItem>
                        )} />
                        <FormField control={form.control} name="unit" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Unidade</FormLabel>
                            <Select onValueChange={(value) => {
                                field.onChange(value);
                                if (value !== 'horas') setUseManHour(false);
                            }} defaultValue={field.value}>
                              <FormControl><SelectTrigger className="h-11"><SelectValue placeholder="Selecione..." /></SelectTrigger></FormControl>
                              <SelectContent>
                                <SelectItem value="unidade">Unidade (un)</SelectItem>
                                <SelectItem value="horas">Horas (h)</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )} />
                    </div>

                     {watchedUnit === 'horas' && (
                        <div className="flex items-center space-x-2 p-4 bg-primary/5 border border-primary/10 rounded-2xl shadow-sm">
                            <Checkbox 
                                id="use-man-hour"
                                checked={useManHour}
                                onCheckedChange={(checked) => {
                                    const isChecked = !!checked;
                                    setUseManHour(isChecked);
                                    if (isChecked) {
                                        form.setValue('cost', manHourCost, { shouldValidate: true });
                                    }
                                }}
                            />
                            <label htmlFor="use-man-hour" className="text-[11px] font-black uppercase tracking-tight leading-none cursor-pointer text-primary">
                              Usar Custo Homem/Hora CODA ({formatCurrency(manHourCost)})
                            </label>
                        </div>
                    )}
                  </div>
                ) : (
                    <div className="space-y-6 animate-in fade-in slide-in-from-top-2 duration-300">
                      <FormField control={form.control} name="percentage" render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Porcentagem (%)</FormLabel>
                            <FormControl><Input type="number" step="0.1" {...field} value={field.value ?? ""} placeholder="Ex: 15" className="h-11 font-bold text-primary" /></FormControl>
                            <p className="text-[9px] font-bold text-muted-foreground pt-1 opacity-60">Aplicado sobre a soma dos serviços base no orçamento.</p>
                            <FormMessage />
                          </FormItem>
                      )} />
                      
                      <div className="space-y-3 p-4 border rounded-2xl bg-muted/10">
                          <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Base de Cálculo</Label>
                          <RadioGroup 
                              value={baseServiceSelection}
                              onValueChange={(value: 'specific' | 'all') => setBaseServiceSelection(value)}
                              className="flex space-x-4 pt-1"
                          >
                              <div className="flex items-center space-x-2">
                                  <RadioGroupItem value="specific" id="bs-specific" />
                                  <Label htmlFor="bs-specific" className="font-bold text-xs cursor-pointer">Escolher serviços</Label>
                              </div>
                              <div className="flex items-center space-x-2">
                                  <RadioGroupItem value="all" id="bs-all" />
                                  <Label htmlFor="bs-all" className="font-bold text-xs cursor-pointer">Todos os serviços</Label>
                              </div>
                          </RadioGroup>
                      </div>

                      {baseServiceSelection === 'specific' && (
                         <FormField
                            control={form.control}
                            name="derivedFromServiceIds"
                            render={({ field }) => (
                              <FormItem className="space-y-3">
                                <FormLabel className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Serviços Habilitados</FormLabel>
                                <Card className="shadow-none border-primary/5 bg-muted/5">
                                    <CardContent className="p-2 space-y-1">
                                        {allServices
                                            .filter(s => s.id !== service?.id && s.serviceType !== 'derivado')
                                            .map((item) => (
                                                <div
                                                    key={item.id}
                                                    className="flex flex-row items-center space-x-3 space-y-0 p-2 hover:bg-primary/5 rounded-lg transition-colors group"
                                                >
                                                    <Checkbox
                                                        id={`serv-${item.id}`}
                                                        checked={field.value?.includes(item.id)}
                                                        onCheckedChange={(checked) => {
                                                            const currentIds = field.value || [];
                                                            if (checked) {
                                                                field.onChange([...currentIds, item.id]);
                                                            } else {
                                                                field.onChange(currentIds.filter(value => value !== item.id));
                                                            }
                                                        }}
                                                    />
                                                    <Label htmlFor={`serv-${item.id}`} className="font-bold text-xs w-full cursor-pointer group-hover:text-primary transition-colors">
                                                        {item.name}
                                                    </Label>
                                                </div>
                                            ))
                                        }
                                    </CardContent>
                                </Card>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                      )}
                    </div>
                )}

                {showCostWarning && !useManHour && watchedServiceType === 'padrão' && (
                    <Alert variant="destructive" className="bg-destructive/5 rounded-2xl border-destructive/20">
                        <AlertCircle className="h-4 w-4" />
                        <AlertTitle className="text-[10px] font-black uppercase">Custo Abaixo da Meta Industrial</AlertTitle>
                        <AlertDescription className="text-[9px] font-bold opacity-80">
                            O custo por hora está inferior ao padrão do sistema ({formatCurrency(manHourCost)}). Isso afetará a margem global.
                        </AlertDescription>
                    </Alert>
                )}
              </form>
            </Form>
          </div>
        </div>

        <DialogFooter className="p-6 border-t bg-muted/10 shrink-0 flex flex-row justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending} className="font-bold rounded-xl h-11 px-6">Cancelar</Button>
          <Button type="submit" form="service-form" disabled={isPending} className="font-black uppercase tracking-tighter rounded-xl h-11 px-8 shadow-lg shadow-primary/20">
            {isPending ? "Gravando..." : formAction}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
