import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, Trash2 } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { getLoginUrl } from "@/const";

export default function Favorites() {
  const { isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  // Queries
  const favoritesQuery = trpc.favorites.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  // Mutations
  const removeFavoriteMutation = trpc.favorites.remove.useMutation({
    onSuccess: () => {
      favoritesQuery.refetch();
      toast.success("Removido dos favoritos");
    },
    onError: () => {
      toast.error("Erro ao remover dos favoritos");
    },
  });

  // Handle remove
  const handleRemove = (favorite: any) => {
    removeFavoriteMutation.mutate({
      holidayDate: favorite.holidayDate,
      state: favorite.state || undefined,
      city: favorite.city || undefined,
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        {/* Header */}
        <header className="border-b bg-white shadow-sm">
          <div className="container mx-auto px-4 py-4">
            <Button variant="ghost" onClick={() => navigate("/")} className="mb-4">
              ← Voltar
            </Button>
            <h1 className="text-3xl font-bold text-slate-900">Meus Favoritos</h1>
          </div>
        </header>

        {/* Main Content */}
        <main className="container mx-auto px-4 py-8">
          <Card className="bg-blue-50 border-blue-200">
            <CardHeader>
              <CardTitle className="text-blue-900">Faça Login</CardTitle>
              <CardDescription className="text-blue-800">
                Você precisa estar autenticado para visualizar seus favoritos
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={() => window.location.href = getLoginUrl()}>
                Fazer Login
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="border-b bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <Button variant="ghost" onClick={() => navigate("/")} className="mb-4">
            ← Voltar
          </Button>
          <h1 className="text-3xl font-bold text-slate-900">Meus Favoritos</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Stats */}
        <Card className="mb-8 bg-gradient-to-r from-red-50 to-pink-50 border-red-200">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <Heart className="w-8 h-8 text-red-600 fill-red-600" />
              <div>
                <p className="text-sm text-slate-600">Total de Favoritos</p>
                <p className="text-3xl font-bold text-slate-900">
                  {favoritesQuery.data?.length || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Favorites List */}
        <div className="space-y-4">
          {favoritesQuery.isLoading ? (
            <Card>
              <CardContent className="pt-6">
                <p className="text-center text-slate-600">Carregando favoritos...</p>
              </CardContent>
            </Card>
          ) : !favoritesQuery.data || favoritesQuery.data.length === 0 ? (
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-8">
                  <Heart className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-600 mb-4">
                    Você ainda não adicionou nenhum feriado aos favoritos
                  </p>
                  <Button onClick={() => navigate("/calendar")}>
                    Explorar Feriados
                  </Button>
                </div>
              </CardContent>
            </Card>
          ) : (
            favoritesQuery.data.map((favorite) => {
              const date = new Date(favorite.holidayDate);
              const dayName = date.toLocaleString("pt-BR", { weekday: "long" });
              const dayNum = date.getDate();
              const monthName = date.toLocaleString("pt-BR", { month: "long" });

              return (
                <Card key={favorite.id} className="hover:shadow-md transition-shadow">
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
                              {favorite.holidayName}
                            </h3>
                            <p className="text-sm text-slate-600 capitalize mb-2">
                              {dayName}
                            </p>
                            <div className="flex gap-2 flex-wrap">
                              <Badge variant="outline" className="text-xs">
                                {favorite.holidayType}
                              </Badge>
                              {favorite.state && (
                                <Badge variant="secondary" className="text-xs">
                                  {favorite.state}
                                </Badge>
                              )}
                              {favorite.city && (
                                <Badge variant="secondary" className="text-xs">
                                  {favorite.city}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemove(favorite)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-5 h-5" />
                      </Button>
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
