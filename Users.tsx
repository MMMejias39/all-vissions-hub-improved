import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Users as UsersIcon, UserPlus, Search, MoreVertical, Shield } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

const users = [
  {
    id: '1',
    name: 'Carlos Silva',
    email: 'carlos.silva@empresa.com',
    role: 'admin',
    area: 'Digital/IT',
    initiatives: 3,
    status: 'Ativo',
  },
  {
    id: '2',
    name: 'Ana Costa',
    email: 'ana.costa@empresa.com',
    role: 'gestor',
    area: 'Offshore',
    initiatives: 5,
    status: 'Ativo',
  },
  {
    id: '3',
    name: 'Pedro Santos',
    email: 'pedro.santos@empresa.com',
    role: 'colaborador',
    area: 'Automação',
    initiatives: 2,
    status: 'Ativo',
  },
  {
    id: '4',
    name: 'Maria Oliveira',
    email: 'maria.oliveira@empresa.com',
    role: 'gestor',
    area: 'Manutenção',
    initiatives: 4,
    status: 'Ativo',
  },
  {
    id: '5',
    name: 'Lucas Ferreira',
    email: 'lucas.ferreira@empresa.com',
    role: 'colaborador',
    area: 'ESG',
    initiatives: 1,
    status: 'Inativo',
  },
  {
    id: '6',
    name: 'Juliana Mendes',
    email: 'juliana.mendes@empresa.com',
    role: 'visualizador',
    area: 'Corporativo',
    initiatives: 0,
    status: 'Ativo',
  },
];

const getRoleBadge = (role: string) => {
  const styles: Record<string, string> = {
    admin: 'bg-primary/10 text-primary border-primary/30',
    gestor: 'bg-info/10 text-info border-info/30',
    colaborador: 'bg-success/10 text-success border-success/30',
    visualizador: 'bg-muted text-muted-foreground',
  };
  return styles[role] || styles.visualizador;
};

const getRoleLabel = (role: string) => {
  const labels: Record<string, string> = {
    admin: 'Administrador',
    gestor: 'Gestor',
    colaborador: 'Colaborador',
    visualizador: 'Visualizador',
  };
  return labels[role] || role;
};

export default function UsersPage() {
  return (
    <MainLayout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <UsersIcon className="h-6 w-6 text-primary" />
              Usuários
            </h1>
            <p className="text-muted-foreground">Gerencie usuários e permissões</p>
          </div>
          <Button>
            <UserPlus className="h-4 w-4 mr-2" />
            Novo Usuário
          </Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
                <UsersIcon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">{users.length}</p>
                <p className="text-xs text-muted-foreground">Total</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-success/10">
                <Shield className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold">{users.filter(u => u.status === 'Ativo').length}</p>
                <p className="text-xs text-muted-foreground">Ativos</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-info/10">
                <UsersIcon className="w-5 h-5 text-info" />
              </div>
              <div>
                <p className="text-2xl font-bold">{users.filter(u => u.role === 'gestor').length}</p>
                <p className="text-xs text-muted-foreground">Gestores</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-warning/10">
                <UsersIcon className="w-5 h-5 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold">{users.filter(u => u.role === 'admin').length}</p>
                <p className="text-xs text-muted-foreground">Admins</p>
              </div>
            </div>
          </Card>
        </div>

        <Card>
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Buscar usuários..." className="pl-10" />
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-3">
          {users.map((user) => (
            <Card key={user.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {user.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="font-medium">{user.name}</h4>
                      <p className="text-sm text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right hidden md:block">
                      <p className="text-sm">{user.area}</p>
                      <p className="text-xs text-muted-foreground">{user.initiatives} iniciativas</p>
                    </div>
                    <Badge variant="outline" className={getRoleBadge(user.role)}>
                      {getRoleLabel(user.role)}
                    </Badge>
                    <Badge variant={user.status === 'Ativo' ? 'default' : 'secondary'}>
                      {user.status}
                    </Badge>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem>Editar</DropdownMenuItem>
                        <DropdownMenuItem>Alterar Permissões</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">Desativar</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </MainLayout>
  );
}
