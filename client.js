window.__ModuleLoader__.load({
  id: 'dsh-append-instant-request',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'append-instant-request'
    const NODE_KIND = 'append-instant-request'
    const SOURCE_KINDS = new Set(['append-instant-request', '追加信息'])

    const zh = {
      title: '上下文注入',
      label: '追加信息',
      summary: '已立即发送 {count} 条排队信息',
    }
    // DSH 暂无繁體中文语言选择项，预置待用，勿删。
    const zhTW = {
      title: '上下文注入',
      label: '附加資訊',
      summary: '已立即傳送 {count} 則排隊訊息',
    }
    const TRANSLATIONS = {
      en: {
        title: 'Context injection',
        label: 'Appended info',
        summary: 'Sent {count} queued message(s) immediately',
      },
      zh,
      'zh-CN': zh,
      'zh-Hans': zh,
      'zh-TW': zhTW,
      'zh-Hant': zhTW,
      ja: {
        title: 'コンテキスト注入',
        label: '追加情報',
        summary: '{count} 件の待機メッセージをすぐに送信しました',
      },
      // DSH 暂无한국어语言选择项，预置待用，勿删。
      ko: {
        title: '컨텍스트 주입',
        label: '추가 정보',
        summary: '대기 중인 메시지 {count}개를 즉시 전송했습니다',
      },
      ru: {
        title: 'Внедрение контекста',
        label: 'Добавленные сведения',
        summary: 'Немедленно отправлено сообщений из очереди: {count}',
      },
      de: {
        title: 'Kontextinjektion',
        label: 'Zusätzliche Informationen',
        summary: '{count} Warteschlangennachricht(en) sofort gesendet',
      },
      fr: {
        title: 'Injection de contexte',
        label: 'Informations ajoutées',
        summary: '{count} message(s) en attente envoyé(s) immédiatement',
      },
      es: {
        title: 'Inyección de contexto',
        label: 'Información añadida',
        summary: 'Se enviaron {count} mensaje(s) en cola inmediatamente',
      },
      pt: {
        title: 'Injeção de contexto',
        label: 'Informações adicionadas',
        summary: '{count} mensagem(ns) da fila enviada(s) imediatamente',
      },
    }
    const EN = TRANSLATIONS.en

    function safeT(t, key, params) {
      try {
        const value = t(key, params)
        if (typeof value === 'string' && value !== key) return value
      } catch {
        // Fall through to the English dictionary.
      }
      const template = EN[key] ?? key
      if (params === undefined) return template
      return template.replace(/\{(\w+)\}/g, (match, name) => (
        name in params ? String(params[name]) : match
      ))
    }

    function isAppendEvent(event) {
      if (event.type !== 'user/message') return false
      if (event.surfaceOp !== undefined && event.surfaceOp !== 'append') return false
      const source = event.data && event.data.source
      return source !== undefined && SOURCE_KINDS.has(source.kind)
    }

    const appendDefinition = {
      kind: NODE_KIND,
      target: 'chat',
      match(event) {
        if (!isAppendEvent(event)) return null
        return {
          id: String(event.data.id),
          role: 'start',
          exclusive: true,
        }
      },
      start(_context, match) {
        const data = match.event.data
        const source = data.source || {}
        const count = typeof source.count === 'number'
          ? source.count
          : Array.isArray(source.messageIds) ? source.messageIds.length : 0
        return {
          seq: match.event.seq,
          content: Array.isArray(data.content) ? data.content : [],
          source,
          count,
        }
      },
      update(context) {
        return context.state
      },
      buildViewNode(context) {
        const state = context.state
        if (state === undefined) return null
        const location = context.start?.location
          ?? context.matches?.[0]?.location
          ?? { kind: 'unresolved' }
        return {
          key: context.key,
          kind: NODE_KIND,
          id: context.id,
          target: 'chat',
          anchorSeq: state.seq,
          location,
          visibility: 'visible',
          data: state,
        }
      },
    }

    function ContextIcon() {
      return h('svg', {
        width: 'calc(14px + var(--dsh-content-font-delta, 0px))',
        height: 'calc(14px + var(--dsh-content-font-delta, 0px))',
        viewBox: '0 0 16 16',
        fill: 'none',
        strokeWidth: 1,
        'aria-hidden': true,
        style: { flex: 'none' },
      },
      h('path', {
        d: 'M5 2.5H3.5C3.23478 2.5 2.98043 2.60536 2.79289 2.79289C2.60536 2.98043 2.5 3.23478 2.5 3.5V13.5C2.5 13.7652 2.60536 14.0196 2.79289 14.2071C2.98043 14.3946 3.23478 14.5 3.5 14.5H12.5C12.7652 14.5 13.0196 14.3946 13.2071 14.2071C13.3946 14.0196 13.5 13.7652 13.5 13.5V3.5C13.5 3.23478 13.3946 2.98043 13.2071 2.79289C13.0196 2.60536 12.7652 2.5 12.5 2.5H11',
        stroke: 'currentColor',
        vectorEffect: 'non-scaling-stroke',
      }),
      h('path', {
        d: 'M8 0.5V7.5',
        stroke: 'currentColor',
        vectorEffect: 'non-scaling-stroke',
      }),
      h('path', {
        d: 'M5.5 5L8 7.5L10.5 5',
        stroke: 'currentColor',
        vectorEffect: 'non-scaling-stroke',
      }),
      h('path', {
        d: 'M5.5 11H10.5',
        stroke: 'currentColor',
        vectorEffect: 'non-scaling-stroke',
      }))
    }

    function ChevronUpIcon() {
      return h('svg', {
        width: 'calc(14px + var(--dsh-content-font-delta, 0px))',
        height: 'calc(14px + var(--dsh-content-font-delta, 0px))',
        viewBox: '0 0 16 16',
        fill: 'none',
        'aria-hidden': true,
        style: { flex: 'none' },
      }, h('path', {
        d: 'M3.5 10L8 5.5L12.5 10',
        stroke: 'currentColor',
        strokeWidth: 1.2,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }))
    }

    function blockPlaceholder(block) {
      if (block === null || typeof block !== 'object') return '[unknown]'
      if (block.type === 'image') return '[image]'
      if (block.type === 'file') {
        return `[file: ${block.attachment?.name ?? 'attachment'}]`
      }
      return `[${String(block.type ?? 'unknown')}]`
    }

    function AppendInstantRequestRow({ node, t }) {
      const [open, setOpen] = React.useState(false)
      const [hover, setHover] = React.useState(false)
      const data = node && node.data ? node.data : {}
      const content = Array.isArray(data.content) ? data.content : []
      const count = typeof data.count === 'number' ? data.count : 0
      const lineHeight = 'calc(24px + var(--dsh-content-font-delta, 0px))'
      const fontSize = 'var(--dsh-content-font-size-secondary, 13px)'
      const body = content.map((block, index) => {
        const text = block && block.type === 'text' && typeof block.text === 'string'
          ? block.text
          : blockPlaceholder(block)
        return h('pre', {
          key: index,
          style: {
            margin: '0 0 6px',
            color: 'var(--dsw-alias-label-secondary)',
            whiteSpace: 'pre-wrap',
            overflowWrap: 'anywhere',
            font: 'inherit',
          },
        }, text)
      })
      const toggle = () => { setOpen(value => !value) }
      const onKeyDown = event => {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        toggle()
      }
      return h('div', {
        'data-append-instant-request': '',
        style: {
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          minWidth: 0,
          paddingBottom: open ? '4px' : undefined,
        },
      },
      h('div', {
        style: {
          display: 'flex',
          alignItems: 'center',
          minWidth: 0,
          userSelect: 'none',
        },
      },
      h('div', {
        role: 'button',
        tabIndex: 0,
        'aria-expanded': open,
        onClick: toggle,
        onKeyDown,
        onMouseEnter: () => { setHover(true) },
        onMouseLeave: () => { setHover(false) },
        style: {
          flex: '1 1 auto',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          height: lineHeight,
          minWidth: 0,
          color: hover
            ? 'var(--dsw-alias-label-secondary)'
            : 'var(--dsw-alias-label-tertiary)',
          transition: 'color 100ms ease',
          cursor: 'pointer',
          userSelect: 'text',
        },
      },
      h('span', {
        style: {
          position: 'relative',
          flex: 'none',
          width: 'calc(16px + var(--dsh-content-font-delta, 0px))',
          height: 'calc(16px + var(--dsh-content-font-delta, 0px))',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: '6px',
          padding: 0,
          border: 'none',
          background: 'none',
          color: 'inherit',
        },
      }, open ? h(ChevronUpIcon) : h(ContextIcon)),
      h('span', {
        style: {
          flex: 'none',
          fontSize,
          lineHeight,
          color: 'inherit',
        },
      }, safeT(t, 'title')),
      h('span', {
        'aria-hidden': true,
        style: {
          flex: 'none',
          width: '2px',
          height: '2px',
          margin: '0 8px',
          borderRadius: '1px',
          background: 'var(--dsw-alias-label-caption)',
        },
      }),
      h('span', {
        style: {
          flex: 'none',
          minWidth: 0,
          overflow: 'hidden',
          color: 'var(--dsw-alias-label-tertiary)',
          fontSize,
          lineHeight,
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        },
      }, safeT(t, 'label')),
      h('span', {
        'aria-hidden': true,
        style: {
          flex: 'none',
          width: '2px',
          height: '2px',
          margin: '0 8px',
          borderRadius: '1px',
          background: 'var(--dsw-alias-label-caption)',
        },
      }),
      h('span', {
        style: {
          flex: '1 1 auto',
          minWidth: 0,
          overflow: 'hidden',
          color: 'var(--dsw-alias-label-tertiary)',
          fontSize,
          lineHeight,
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        },
      }, safeT(t, 'summary', { count })))),
      open
        ? h('div', {
          style: {
            boxSizing: 'border-box',
            width: 'calc(100% - 22px - var(--dsh-content-font-delta, 0px))',
            maxHeight: '141px',
            margin: '4px 0 0 calc(22px + var(--dsh-content-font-delta, 0px))',
            overflow: 'auto',
            padding: '10px 16px 12px 12px',
            border: 'none',
            borderRadius: 'var(--dsw-radius-md)',
            background: 'var(--dsw-alias-markdown-code-block)',
            color: 'var(--dsw-alias-label-tertiary)',
            fontFamily: 'var(--ds-font-family-code)',
            fontSize: '11px',
            lineHeight: '16px',
            fontWeight: 400,
          },
        }, body)
        : null)
    }

    return {
      inject: ['slots', 'uiConversation', 'locale'],
      apply(ctx) {
        for (const [locale, dict] of Object.entries(TRANSLATIONS)) {
          try {
            ctx.effect(
              () => ctx.locale.register(NS, locale, dict),
              `append-instant-request: locale ${locale}`,
            )
          } catch {
            // A missing or rejected locale must not disable the row; safeT
            // falls back to the English dictionary above.
          }
        }
        ctx.effect(
          () => ctx.uiConversation.events.register(appendDefinition),
          'append-instant-request: conversation event',
        )
        ctx.slots.inject('conversation.chat.node', () => ctx.slots.register({
          name: 'conversation.chat.node',
          key: NODE_KIND,
          locale: NS,
        }, AppendInstantRequestRow))
      },
    }
  },
})
