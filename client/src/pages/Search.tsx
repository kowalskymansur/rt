import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Heart, Search as SearchIcon } from "lucide-react";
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

export default function Search() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
  const [selectedState, setSelectedState] = useState<string>("");
  const [selectedCity, setSelectedCity] = useState<string>("");

  // Queries
  const yearsQuery = trpc.holidays.getAvailableYears.useQuery();
  const statesQuery = trpc.holidays.getAvailableStates.useQuery({ year: selectedYear });
  const citiesQuery = trpc.holidays.getAvailableCities.useQuery(
    { year: selectedYear, state: selectedState },
    { enabled: !!selectedState }
  );
  
  const searchQuery_trpc = trpc.holidays.search.useQuery(
    { year: selectedYear, query: searchQuery },
    { enabled: searchQuery.length > 0 }
  );

  const stateHolidaysQuery = trpc.holidays.getByState.useQuery(
    { year: selectedYear, state: selectedState },
    { enabled: selectedState.length > 0 && searchQuery.length === 0 }
  );

  const cityHolidaysQuery = trpc.holidays.getByStateCity.useQuery(
    { year: selectedYear, state: selectedState, city: selectedCity },
    { enabled: selectedState.length > 0 && selectedCity.length > 0 && searchQuery.length === 0 }
  );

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

  // Determine which holidays to display
  let holidays: Holiday[] = [];
  let isLoading = false;

  if (searchQuery.length > 0) {
    holidays = searchQuery_trpc.data || [];
    isLoading = searchQuery_trpc.isLoading;
  } else if (selectedCity) {
    holidays = cityHolidaysQuery.data || [];
    isLoading = cityHolidaysQuery.isLoading;
  } else if (selectedState) {
    holidays = stateHolidaysQuery.data || [];
    isLoading = stateHolidaysQuery.isLoading;
  }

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="border-b bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <Button variant="ghost" onClick={() => navigate("/")} className="mb-4">
            ← Voltar
          </Button>
          <h1 className="text-3xl font-bold text-slate-900">Buscar Feriados</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Search Controls */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Filtros de Busca</CardTitle>
            <CardDescription>
              Use os filtros abaixo para encontrar feriados específicos
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Search by name */}
              <div>
                <label className="text-sm font-medium text-slate-700 mb-2 block">
                  Buscar por Nome
                </label>
                <div className="relative">
                  <SearchIcon className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                  <Input
                    placeholder="Ex: Carnaval, Natal, Independência..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Year selector */}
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

              {/* State selector */}
              <div>
                <label className="text-sm font-medium text-slate-700 mb-2 block">
                  Estado
                </label>
                <Select value={selectedState} onValueChange={(value) => {
                  setSelectedState(value);
                  setSelectedCity("");
                }}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um estado" />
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

              {/* City selector */}
              {selectedState && (
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-2 block">
                    Cidade
                  </label>
                  <Select value={selectedCity} onValueChange={setSelectedCity}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione uma cidade" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Todos os municípios</SelectItem>
                      {citiesQuery.data?.map((city) => (
                        <SelectItem key={city} value={city}>
                          {city}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">
            Resultados
          </h2>
          <p className="text-slate-600">
            {holidays.length} feriado(s) encontrado(s)
          </p>
        </div>

        {/* Holidays List */}
        <div className="space-y-4">
          {isLoading ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-slate-600">Carregando feriados...</p>
              </CardContent>
            </Card>
          ) : holidays.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-slate-600">
                  Nenhum feriado encontrado com esses critérios
                </p>
              </CardContent>
            </Card>
          ) : (
            holidays.map((holiday) => {
              const date = new Date(holiday.date);
              const dayName = date.toLocaleString("pt-BR", { weekday: "long" });
              const dayNum = date.getDate();
              const monthName = date.toLocaleString("pt-BR", { month: "long" });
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
                              {monthName.slice(0, 3)}
                            </div>
                          </div>
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-slate-900">
                              {holiday.name}
                            </h3>
                            <p className="text-sm text-slate-600 capitalize mb-2">
                              {dayName}
                            </p>
                            <div className="flex gap-2 flex-wrap">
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
