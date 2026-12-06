/*
 * DropChat - Instant Local P2P Encrypted Chat
 * Created by Ben Timothy
 * GitHub: https://github.com/BenTimothyM
 * Portfolio: https://nneb.is-a.dev/
 */

"use client";

import { useState } from "react";
import Header from "@/components/Header";
import Radar from "@/components/Radar";
import ChatView from "@/components/ChatView";
import Footer from "@/components/Footer";
import { usePeerNetwork } from "@/hooks/usePeerNetwork";

export default function RadarPage() {
  const network = usePeerNetwork();
  const [activePeerId, setActivePeerId] = useState<string | null>(null);

  const activePeer = network.peers.find((p) => p.id === activePeerId) ?? null;
  const session = activePeerId ? network.sessions[activePeerId] : undefined;
  const inChat = Boolean(activePeerId && session);

  return (
    <div className="flex h-[100dvh] flex-col">
      <Header
        connectionStatus={network.status}
        localAlias={network.localIdentity.alias}
        onRenameAlias={network.renameAlias}
        activePeer={activePeer}
        session={session}
        onBack={() => setActivePeerId(null)}
      />

      <main className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
        {inChat && activePeerId && session ? (
          <ChatView
            key={activePeerId}
            session={session}
            onSend={(text) => network.sendMessage(activePeerId, text)}
            onDisconnect={() => {
              network.disconnect(activePeerId);
              setActivePeerId(null);
            }}
          />
        ) : (
          <Radar
            peers={network.peers}
            status={network.status}
            onSelect={(peer) => {
              setActivePeerId(peer.id);
              network.connect(peer.id);
            }}
          />
        )}
      </main>

      {inChat ? null : <Footer />}
    </div>
  );
}
