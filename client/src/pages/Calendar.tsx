import { useState, useMemo } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Heart, ChevronLeft, ChevronRight } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { toast } from "sonner";

interface Holiday {
  date: string;
  name: string;
  type: string;
  state?: string;
  city?: string;
  codigo_ibge?: number;
}

export default function Calendar() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
  const [selectedMonth, setSelectedMonth] = useState((new Date().getMonth() + 1).toString().padStart(2, "0"));
  const [selectedState, setSelectedState] = useState<string>("");

  // Queries
  const yearsQuery = trpc.holidays.getAvailableYears.useQuery();
  const statesQuery = trpc.holidays.getAvailableStates.useQuery({ year: selectedYear });
  const holidaysQuery = trpc.holidays.getByYearMonth.useQuery({
    year: selectedYear,
    month: selectedMonth,
  });
  const favoritesQuery = trpc.favorites.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  // Mutations
  const addFavoriteMutation = trpc.favorites.add.useMutation({
    onSuccess: () => {
      favoritesQuery.refetch();
      toast.success("Adicionado aos favoritos!");
    },
    onError: () => {
      toast.error("Erro ao adicionar aos favoritos");
    },
  });

  const removeFavoriteMutation = trpc.favorites.remove.useMutation({
    onSuccess: () => {
      favoritesQuery.refetch();
      toast.success("Removido dos favoritos");
    },
    onError: () => {
      toast.error("Erro ao remover dos favoritos");
    },
  });

  // Filter holidays by state if selected
  const filteredHolidays = useMemo(() => {
    if (!holidaysQuery.data) return [];
    if (!selectedState) return holidaysQuery.data;
    return holidaysQuery.data.filter(
      (h) => h.state === selectedState || !h.state
    );
  }, [holidaysQuery.data, selectedState]);

  // Check if holiday is favorited
  const isFavorited = (holiday: Holiday) => {
    if (!favoritesQuery.data) return false;
    return favoritesQuery.data.some(
      (fav) =>
        fav.holidayDate === holiday.date &&
        fav.state === (holiday.state || null) &&
        fav.city === (holiday.city || null)
    );
  };

  // Toggle favorite
  const toggleFavorite = (holiday: Holiday) => {
    if (!isAuthenticated) {
      toast.error("Faça login para adicionar favoritos");
      return;
    }

    if (isFavorited(holiday)) {
      removeFavoriteMutation.mutate({
        holidayDate: holiday.date,
        state: holiday.state,
        city: holiday.city,
      });
    } else {
      addFavoriteMutation.mutate({
        holidayDate: holiday.date,
        holidayName: holiday.name,
        holidayType: holiday.type,
        state: holiday.state,
        city: holiday.city,
        codigoIbge: holiday.codigo_ibge,
      });
    }
  };

  const monthName = new Date(`${selectedYear}-${selectedMonth}-01`).toLocaleString("pt-BR", {
    month: "long",
    year: "numeric",
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="border-b bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <Button variant="ghost" onClick={() => navigate("/")} className="mb-4">
            ← Voltar
          </Button>
          <h1 className="text-3xl font-bold text-slate-900">Calendário de Feriados</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Controls */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Filtros</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium text-slate-700 mb-2 block">
                  Ano
                </label>
                <Select value={selectedYear} onValueChange={setSelectedYear}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {yearsQuery.data?.map((year) => (
                      <SelectItem key={year} value={year}>
                        {year}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700 mb-2 block">
                  Mês
                </label>
                <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 12 }, (_, i) => {
                      const month = (i + 1).toString().padStart(2, "0");
                      const monthName = new Date(`2024-${month}-01`).toLocaleString("pt-BR", {
                        month: "long",
                      });
                      return (
                        <SelectItem key={month} value={month}>
                          {monthName.charAt(0).toUpperCase() + monthName.slice(1)}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700 mb-2 block">
                  Estado
                </label>
                <Select value={selectedState} onValueChange={setSelectedState}>
                  <SelectTrigger>
                    <SelectValue placeholder="Todos os estados" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Todos os estados</SelectItem>
                    {statesQuery.data?.map((state) => (
                      <SelectItem key={state} value={state}>
                        {state}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Month Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-900 capitalize">
            {monthName}
          </h2>
          <p className="text-slate-600">
            {filteredHolidays.length} feriado(s) encontrado(s)
          </p>
        </div>

        {/* Holidays List */}
        <div className="space-y-4">
          {holidaysQuery.isLoading ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-slate-600">Carregando feriados...</p>
              </CardContent>
            </Card>
          ) : filteredHolidays.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-slate-600">
                  Nenhum feriado encontrado para este período
                </p>
              </CardContent>
            </Card>
          ) : (
            filteredHolidays.map((holiday) => {
              const date = new Date(holiday.date);
              const dayName = date.toLocaleString("pt-BR", { weekday: "long" });
              const dayNum = date.getDate();
              const isFav = isFavorited(holiday);

              return (
                <Card key={`${holiday.date}-${holiday.state}-${holiday.city}`} className="hover:shadow-md transition-shadow">
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="text-center">
                            <div className="text-2xl font-bold text-blue-600">{dayNum}</div>
                            <div className="text-xs text-slate-600 capitalize">
                              {dayName.slice(0, 3)}
                            </div>
                          </div>
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-slate-900">
                              {holiday.name}
                            </h3>
                            <div className="flex gap-2 mt-1">
                              <Badge variant="outline" className="text-xs">
                                {holiday.type}
                              </Badge>
                              {holiday.state && (
                                <Badge variant="secondary" className="text-xs">
                                  {holiday.state}
                                </Badge>
                              )}
                              {holiday.city && (
                                <Badge variant="secondary" className="text-xs">
                                  {holiday.city}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                      {isAuthenticated && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => toggleFavorite(holiday)}
                          className={isFav ? "text-red-600" : "text-slate-400"}
                        >
                          <Heart
                            className="w-5 h-5"
                            fill={isFav ? "currentColor" : "none"}
                          />
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}
