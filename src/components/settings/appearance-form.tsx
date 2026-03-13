"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { appearanceSettingsSchema, type AppearanceSettingsSchema } from "@/app/actions/schema";
import { updateAppearanceSettings } from "@/app/actions/settingsActions";
import type { AppearanceSettings } from "@/lib/types";

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Palette, Building2, Layout, CheckCircle2, RefreshCcw, Monitor, Type, MousePointer2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface AppearanceFormProps {
  initialData: AppearanceSettings;
}

const PRESET_COLORS = [
  { name: "Laranja Industrial", value: "25 82% 52%" },
  { name: "Azul Corporativo", value: "221 83% 53%" },
  { name: "Verde Esmeralda", value: "142 76% 36%" },
  { name: "Roxo Moderno", value: "262 83% 58%" },
  { name: "Vermelho Alerta", value: "0 84% 60%" },
  { name: "Ardósia Premium", value: "215 25% 27%" },
];

export function AppearanceForm({ initialData }: AppearanceFormProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = React.useTransition();

  const form = useForm<AppearanceSettingsSchema>({
    resolver: zodResolver(appearanceSettingsSchema),
    defaultValues: initialData,
  });

  const watchedValues = form.watch();
  const selectedColor = watchedValues.primaryColor;

  const onSubmit = (values: AppearanceSettingsSchema) => {
    startTransition(async () => {
      const result = await updateAppearanceSettings(values);
      if (result.success) {
        toast({ title: "Sucesso!", description: "Aparência atualizada. As mudanças foram aplicadas." });
        window.location.reload();
      } else {
        toast({ variant: "destructive", title: "Erro", description: result.message });
      }
    });
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
      <div className="xl:col-span-2 space-y-8 pb-20">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            {/* Seção 1: Marca */}
            <Card className="shadow-lg border-primary/10 overflow-hidden">
              <CardHeader className="bg-muted/30">
                <div className="flex items-center gap-3 text-primary mb-1">
                    <Building2 size={24} className="stroke-[2.5px]" />
                    <CardTitle className="text-xl">Identidade da Marca</CardTitle>
                </div>
                <CardDescription>Defina como sua empresa é representada visualmente.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 pt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField
                        control={form.control}
                        name="companyName"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Nome da Empresa</FormLabel>
                            <FormControl><Input placeholder="Ex: CODA AUTOMAÇÃO CRM" className="h-11" {...field} /></FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="sidebarBranding"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Exibição no Menu</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl><SelectTrigger className="h-11"><SelectValue /></SelectTrigger></FormControl>
                                <SelectContent>
                                    <SelectItem value="both">Logo e Nome</SelectItem>
                                    <SelectItem value="logo">Apenas Logo</SelectItem>
                                    <SelectItem value="name">Apenas Nome</SelectItem>
                                </SelectContent>
                            </Select>
                            </FormItem>
                        )}
                    />
                </div>

                <FormField
                  control={form.control}
                  name="logoUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">URL da Logo (PNG/SVG)</FormLabel>
                      <div className="flex gap-4">
                        <FormControl><Input placeholder="https://..." className="h-11" {...field} /></FormControl>
                        {field.value && (
                            <div className="h-11 w-11 border rounded-lg bg-white p-1.5 shrink-0 flex items-center justify-center overflow-hidden shadow-inner">
                                <img src={field.value} alt="Preview" className="max-h-full max-w-full object-contain" />
                            </div>
                        )}
                      </div>
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Seção 2: Estilo dos Elementos */}
            <Card className="shadow-lg border-primary/10 overflow-hidden">
              <CardHeader className="bg-muted/30">
                <div className="flex items-center gap-3 text-primary mb-1">
                    <MousePointer2 size={24} className="stroke-[2.5px]" />
                    <CardTitle className="text-xl">Estilo dos Elementos</CardTitle>
                </div>
                <CardDescription>Controle o arredondamento e a densidade visual global.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-8 pt-6">
                <FormField
                  control={form.control}
                  name="borderRadius"
                  render={({ field }) => (
                    <FormItem className="space-y-3">
                      <FormLabel className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Arredondamento (Radius)</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="grid grid-cols-2 md:grid-cols-4 gap-4"
                        >
                          {[
                            { label: "Industrial", value: "0rem" },
                            { label: "Suave", value: "0.5rem" },
                            { label: "Moderno", value: "0.85rem" },
                            { label: "Round", value: "1.5rem" },
                          ].map((option) => (
                            <Label
                              key={option.value}
                              className={cn(
                                "flex flex-col items-center justify-center rounded-xl border-2 border-muted p-4 hover:bg-accent hover:text-accent-foreground cursor-pointer transition-all",
                                field.value === option.value && "border-primary bg-primary/5 ring-2 ring-primary/10"
                              )}
                            >
                              <RadioGroupItem value={option.value} className="sr-only" />
                              <div 
                                className="h-8 w-12 border-2 border-primary/20 mb-2" 
                                style={{ borderRadius: option.value }}
                              />
                              <span className="text-[10px] font-bold uppercase">{option.label}</span>
                            </Label>
                          ))}
                        </RadioGroup>
                      </FormControl>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="fontFamily"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Família Tipográfica</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger className="h-11"><SelectValue /></SelectTrigger></FormControl>
                        <SelectContent>
                            <SelectItem value="sans" className="font-sans">San-Serif (Padrão Moderno)</SelectItem>
                            <SelectItem value="serif" className="font-serif">Serif (Elegante/Tradicional)</SelectItem>
                            <SelectItem value="mono" className="font-mono">Monospaced (Técnico/Dados)</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            {/* Seção 3: Cores */}
            <Card className="shadow-lg border-primary/10 overflow-hidden">
              <CardHeader className="bg-muted/30">
                <div className="flex items-center gap-3 text-primary mb-1">
                    <Palette size={24} className="stroke-[2.5px]" />
                    <CardTitle className="text-xl">Paleta de Cores</CardTitle>
                </div>
                <CardDescription>A cor primária define a vibração dos elementos interativos.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-8 pt-6">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {PRESET_COLORS.map((color) => (
                    <button
                      key={color.value}
                      type="button"
                      onClick={() => form.setValue("primaryColor", color.value)}
                      className={cn(
                        "group relative flex flex-col items-start p-4 rounded-xl border-2 transition-all duration-200 text-left",
                        selectedColor === color.value 
                          ? "border-primary bg-primary/5 shadow-md ring-4 ring-primary/10" 
                          : "border-border hover:border-primary/30 hover:bg-muted/50"
                      )}
                    >
                      <div className="h-6 w-12 rounded-md mb-3 shadow-inner" style={{ backgroundColor: `hsl(${color.value})` }} />
                      <span className="text-[10px] font-black uppercase tracking-tighter truncate w-full">{color.name}</span>
                      {selectedColor === color.value && <CheckCircle2 className="absolute top-2 right-2 h-4 w-4 text-primary" />}
                    </button>
                  ))}
                </div>

                <div className="pt-4 border-t border-dashed">
                  <FormField
                    control={form.control}
                    name="primaryColor"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Código HSL Customizado</FormLabel>
                        <FormControl><Input placeholder="Ex: 25 82% 52%" {...field} className="font-mono text-sm bg-muted/20" /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
              <CardFooter className="border-t px-6 py-6 bg-muted/10 flex justify-between items-center">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <RefreshCcw size={14} className="animate-spin-slow" /> 
                    <span>Alterações globais.</span>
                </div>
                <Button type="submit" size="lg" className="px-10 font-bold shadow-lg" disabled={isPending}>
                  {isPending ? "Salvando..." : "Aplicar Configurações"}
                </Button>
              </CardFooter>
            </Card>
          </form>
        </Form>
      </div>

      {/* Preview Column */}
      <div className="space-y-6 sticky top-8">
        <h3 className="text-[10px] uppercase tracking-[0.2em] font-black text-muted-foreground pl-1">Live Preview</h3>
        <Card className="overflow-hidden border-2 shadow-2xl transition-all" style={{ borderRadius: watchedValues.borderRadius }}>
          <div className="h-3 bg-muted border-b"></div>
          <div className="p-0 flex min-h-[300px]">
            {/* Sidebar Mockup */}
            <div className="w-16 bg-sidebar border-r flex flex-col items-center py-4 gap-4">
              <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center overflow-hidden">
                {watchedValues.logoUrl ? (
                  <img src={watchedValues.logoUrl} className="w-5 h-5 object-contain" alt="mini-logo" />
                ) : (
                  <div className="w-4 h-4 bg-primary rounded-sm" />
                )}
              </div>
              {[1,2,3].map(i => <div key={i} className={cn("w-8 h-8", i === 1 ? "bg-primary/10 text-primary flex items-center justify-center" : "bg-muted")} style={{ borderRadius: watchedValues.borderRadius }} />)}
            </div>
            {/* Content Mockup */}
            <div className="flex-1 p-6 space-y-4 bg-background" style={{ fontFamily: watchedValues.fontFamily }}>
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="h-4 w-24 bg-muted" style={{ borderRadius: watchedValues.borderRadius }}></div>
                  <div className="h-2 w-16 bg-muted/50" style={{ borderRadius: watchedValues.borderRadius }}></div>
                </div>
                <div className="h-10 w-10 rounded-full bg-primary/20"></div>
              </div>
              <div className="space-y-2 pt-4">
                <div className="h-3 w-full bg-muted/30" style={{ borderRadius: watchedValues.borderRadius }}></div>
                <div className="h-3 w-3/4 bg-muted/30" style={{ borderRadius: watchedValues.borderRadius }}></div>
              </div>
              <div className="pt-6 flex gap-3">
                <div className="h-10 w-28 bg-primary shadow-md flex items-center justify-center text-[10px] text-primary-foreground font-bold" style={{ borderRadius: watchedValues.borderRadius }}>Botão Primário</div>
                <div className="h-10 w-28 border border-primary/20 bg-primary/5 flex items-center justify-center text-[10px] text-primary font-bold" style={{ borderRadius: watchedValues.borderRadius }}>Secundário</div>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-6 bg-muted/30 border-dashed text-center">
          <Monitor className="mx-auto h-8 w-8 text-muted-foreground/50 mb-3" />
          <p className="text-[11px] font-medium text-muted-foreground leading-relaxed">
            Esta prévia reflete as mudanças de arredondamento e tipografia em tempo real. Teste o contraste da sua cor primária com o fundo.
          </p>
        </Card>
      </div>
    </div>
  );
}
