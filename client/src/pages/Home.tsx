import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Heart, Search, MapPin } from "lucide-react";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";

export default function Home() {
  const { user, isAuthenticated, logout } = useAuth();
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="border-b bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-slate-900">Feriados Brasil</h1>
          </div>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <span className="text-sm text-slate-600">Olá, {user?.name}</span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => logout()}
                >
                  Sair
                </Button>
              </>
            ) : (
              <Button
                size="sm"
                onClick={() => window.location.href = getLoginUrl()}
              >
                Entrar
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-slate-900 mb-4">
            Consulte Feriados Brasileiros
          </h2>
          <p className="text-lg text-slate-600 mb-8">
            Visualize, busque e gerencie feriados nacionais, estaduais e municipais do Brasil
          </p>
          <div className="flex gap-4 justify-center">
            <Button
              size="lg"
              onClick={() => navigate("/calendar")}
              className="gap-2"
            >
              <Calendar className="w-5 h-5" />
              Ver Calendário
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => navigate("/search")}
              className="gap-2"
            >
              <Search className="w-5 h-5" />
              Buscar Feriados
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
              <CardTitle className="text-lg">Calendário Interativo</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Visualize todos os feriados em um calendário interativo por ano e mês
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <Search className="w-6 h-6 text-green-600" />
              </div>
              <CardTitle className="text-lg">Busca Avançada</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Busque feriados por nome, tipo ou período específico
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <MapPin className="w-6 h-6 text-purple-600" />
              </div>
              <CardTitle className="text-lg">Filtro por Localização</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Filtre feriados por estado e cidade específicos
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4">
                <Heart className="w-6 h-6 text-red-600" />
              </div>
              <CardTitle className="text-lg">Favoritos</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Salve seus feriados favoritos para acesso rápido
              </CardDescription>
            </CardContent>
          </Card>
        </div>

        {/* CTA Section */}
        {!isAuthenticated && (
          <Card className="bg-blue-50 border-blue-200">
            <CardHeader>
              <CardTitle className="text-blue-900">Crie sua Conta</CardTitle>
              <CardDescription className="text-blue-800">
                Faça login para salvar seus feriados favoritos e personalizar sua experiência
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                onClick={() => window.location.href = getLoginUrl()}
                className="gap-2"
              >
                Fazer Login
              </Button>
            </CardContent>
          </Card>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t bg-white mt-12">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-slate-600">
          <p>© 2026 Feriados Brasil. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
