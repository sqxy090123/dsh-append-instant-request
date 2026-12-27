[English](../README.md) | [简体中文](README_CN.md) | [日本語](README_JA.md) | [Español](README_ES.md) | [Français](README_FR.md) | Deutsch | [Русский](README_RU.md) | [Português](README_PT.md)

> [!WARNING]
> **Dieses Plugin wird nicht mehr gepflegt.** DeepSeek Harness 0.4.0-rc.1 unterstützt das sofortige Senden wartender Nachrichten jetzt nativ, daher ist die von diesem Plugin gebotene Einfügung von Zusatzinformationen eingebaut. Aktualisiere DSH und deinstalliere dieses Plugin. Das Repository bleibt als Referenz verfügbar; die Pflege könnte wieder aufgenommen werden, falls die native Funktion nicht ausreicht.

# Sofortige Zusatzanfrage

Wenn DeepSeek Harness ein Tool ausführt und der Benutzer Nachrichten sendet, die in die Warteschlange gelangen, bleibt die Warteschlange erhalten. Klicken Sie bei einer Nachricht in der Warteschlange auf die Papierflieger-Schaltfläche (Steer / sofort senden), um sie in die Sendeliste für den nächsten Schritt zu verschieben. Das Plugin fasst die ausgewählten Nachrichten in Klickreihenfolge zu einer Kontextinjektion „Zusätzliche Informationen“ zusammen. Nicht angeklickte Nachrichten bleiben in der Warteschlange und werden im nächsten Durchlauf verarbeitet.

![Deutsche Vorschau der Kontextinjektionszeile](../docs/preview.de.png)

## Installation

Von npm installieren:

```sh
npm install dsh-append-instant-request
dsh plugin add dsh-append-instant-request
```

Oder direkt von GitHub installieren:

```sh
dsh plugin add github:sqxy090123/dsh-append-instant-request
```

Wählen Sie in der DSH-Seite **Plugins** die Option **Plugin hinzufügen** und zeigen Sie auf dieses Repository-Verzeichnis. Im Verzeichnis `dist/` liegt außerdem das mit `npm pack` erzeugte Paket.

## Verhalten

- Während der Tool-Ausführung wird die Warteschlange `next-turn` nicht automatisch geleert; alle Nachrichten bleiben standardmäßig bis zum nächsten Durchlauf erhalten.
- Ein Klick auf die Papierflieger-Schaltfläche einer Nachricht verschiebt sie in die Sendeliste für den nächsten Schritt. Mehrere Klicks werden in Klickreihenfolge angeordnet.
- Vor der nächsten Modellanfrage werden nur die ausgewählten Benutzernachrichten zu einer Kontextnachricht mit der Quelle „Zusätzliche Informationen“ zusammengefasst.
- Die injizierte Nachricht erscheint als Zeile „Kontextinjektion“. Beim Aufklappen werden die ursprünglichen Eingaben nummeriert und mit Zeilenumbrüchen angezeigt.
- Der Text der Injektion für das Modell bleibt englisch. Zeilentitel, Quellenbezeichnung und Zusammenfassung folgen der DSH-Oberflächensprache: Englisch, vereinfachtes Chinesisch, Japanisch, Spanisch, Französisch, Deutsch, Russisch und Portugiesisch.
- Nicht angeklickte Nachrichten werden weder verschoben noch gelöscht; sie folgen dem normalen DSH-Warteschlangenverhalten für den nächsten Durchlauf.
- Wird ein Schritt mit ausgewählten Nachrichten abgelehnt oder abgebrochen, gibt der Claim-Fallback von DSH die Nachrichten an die Warteschlange zurück.
- Es wird keine separate Schaltfläche in der Warteschlangenzeile hinzugefügt; die vorhandene Papierflieger-Schaltfläche (interne Aktion `steer`) dient als „sofort senden“.

## Bekannte Einschränkungen

- Das Zusammenfassen zu „Zusätzliche Informationen“ gilt nur für Modellrunden, die Tools aufrufen. Beim Klick auf „sofort senden“ während einer normalen Textantwort bleibt das normale Steer-Verhalten von DSH erhalten.
- Erfordert das Verhalten von DSH `0.4.0-alpha.2` für `agent/pre-step`, `agent/turn-stopping` und `session/event`.

## Lizenz

MIT
