[English](../README.md) | [简体中文](README_CN.md) | [日本語](README_JA.md) | Español | [Français](README_FR.md) | [Deutsch](README_DE.md) | [Русский](README_RU.md) | [Português](README_PT.md)

> [!WARNING]
> **Este plugin ya no se mantiene.** DeepSeek Harness 0.4.0-rc.1 incorporó de forma nativa el envío inmediato de mensajes en cola, por lo que la inyección de información adjunta que ofrecía este plugin ahora está integrada. Actualiza DSH y desinstala este plugin. El repositorio sigue disponible como referencia y el mantenimiento podría reanudarse si la función nativa resulta insuficiente.

# Solicitud de adición inmediata

Cuando DeepSeek Harness ejecuta una herramienta y el usuario envía mensajes que entran en la cola de espera, la cola permanece intacta. Haz clic en el botón de avión de papel de un mensaje en cola (Steer / enviar inmediatamente) para moverlo a la lista de envío del siguiente paso. El plugin combina los mensajes seleccionados en una inyección de contexto «Información añadida» en el orden de los clics. Los mensajes no seleccionados permanecen en la cola de espera para el siguiente turno.

![Vista previa en español de la fila de inyección de contexto](../docs/preview.es.png)

## Instalación

Instala desde npm:

```sh
npm install dsh-append-instant-request
dsh plugin add dsh-append-instant-request
```

O directamente desde GitHub:

```sh
dsh plugin add github:sqxy090123/dsh-append-instant-request
```

En la página **Plugins** de DSH, elige **Añadir plugin** y apunta al directorio de este repositorio. El directorio `dist/` también contiene el paquete generado con `npm pack`.

## Comportamiento

- Durante la ejecución de herramientas no se consume automáticamente la cola `next-turn`; todos los mensajes permanecen en espera por defecto.
- Al hacer clic en el botón de avión de papel de un mensaje en cola, este se mueve a la lista de envío del siguiente paso. Varios clics se ordenan según el orden de los clics.
- Antes de la siguiente petición al modelo, solo los mensajes de usuario seleccionados se combinan en un mensaje de contexto cuya fuente es «Información añadida».
- El mensaje inyectado se muestra como una fila «Inyección de contexto». Al expandirla se ve la entrada original, numerada y separada por saltos de línea.
- El texto de la inyección para el modelo permanece en inglés. El título, la etiqueta de fuente y el resumen siguen el idioma de la interfaz de DSH: inglés, chino simplificado, japonés, español, francés, alemán, ruso y portugués.
- Los mensajes no seleccionados no se mueven ni se eliminan; siguen el comportamiento normal de la cola de DSH para el siguiente turno.
- Si el paso de los mensajes seleccionados se rechaza o cancela, el mecanismo de devolución claim de DSH devuelve los mensajes a la cola de espera.
- No se añade un botón independiente en la fila de cola; se reutiliza el botón existente de avión de papel (acción interna `steer`) como «enviar inmediatamente».

## Limitaciones conocidas

- La combinación en «Información añadida» solo se aplica a los turnos del modelo que llaman a herramientas. Si se pulsa «enviar inmediatamente» durante una respuesta de texto normal, se mantiene el comportamiento Steer normal de DSH.
- Requiere el comportamiento de DSH `0.4.0-alpha.2` para `agent/pre-step`, `agent/turn-stopping` y `session/event`.

## Licencia

MIT
