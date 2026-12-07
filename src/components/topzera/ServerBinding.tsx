import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { bindServer } from "@/lib/store.functions";
import { BRP_SERVERS, type BrpServer } from "@/lib/discord-rules";
import { accessIsActive } from "@/lib/store-rules";
export function ServerBinding({
  access,
  servers,
}: {
  access: { id: number; ativo: boolean; expires_at: string | null; max_servers: number };
  servers: { server: string; nick: string }[];
}) {
  const bind = useServerFn(bindServer);
  const qc = useQueryClient();
  const [server, setServer] = useState<BrpServer>("1");
  const [nick, setNick] = useState("");
  const [busy, setBusy] = useState(false);
  const available = accessIsActive(access.ativo, access.expires_at, Date.now());
  const existing = servers.find((s) => s.server === server);
  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await bind({ data: { id: access.id, server, nick } });
      await qc.invalidateQueries({ queryKey: ["account"] });
      toast.success("Whitelist ativada neste servidor.");
      setNick("");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Não foi possível ativar.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="mt-5 border-t pt-4">
      <p className="text-xs text-muted-foreground">
        Nicks ativados: {servers.length} / {access.max_servers}
      </p>
      <ul className="mt-3 space-y-2">
        {servers.map((s) => (
          <li key={s.server} className="flex items-center gap-2 text-sm">
            <Check className="size-3 text-success" />
            <span>
              BRP {s.server} · {s.nick}
            </span>
          </li>
        ))}
      </ul>
      {available && (
        <form onSubmit={save} className="mt-4 space-y-3">
          <Select
            value={server}
            onValueChange={(value) => {
              const found = BRP_SERVERS.find((s) => s === value);
              if (found) {
                setServer(found);
                setNick(servers.find((s) => s.server === found)?.nick ?? "");
              }
            }}
          >
            <SelectTrigger aria-label="Servidor para ativar">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {BRP_SERVERS.map((s) => (
                <SelectItem key={s} value={s}>
                  Brasil Roleplay {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            aria-label="Nick do servidor"
            placeholder="Nome_Sobrenome"
            required
            value={nick}
            onChange={(e) => setNick(e.target.value)}
            minLength={3}
            maxLength={24}
          />
          <Button
            type="submit"
            variant="secondary"
            className="w-full"
            disabled={busy || (!existing && servers.length >= access.max_servers)}
          >
            <Plus />
            {busy ? "Ativando..." : existing ? "Atualizar nick" : "Ativar whitelist"}
          </Button>
        </form>
      )}
    </div>
  );
}
