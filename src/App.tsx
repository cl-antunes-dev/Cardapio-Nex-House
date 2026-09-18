import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowRight,
  Check,
  Clock3,
  Flame,
  Home,
  LocateFixed,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  Store,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react'
import { STORE } from './config'
import {
  categories,
  deliveryFees,
  getProductPrice,
  pizzaSizeLabels,
  pizzaSizes,
  products,
  type CartLine,
  type CategoryId,
  type PizzaSize,
  type Product,
} from './menu'

type Fulfillment = 'delivery' | 'pickup'
type PaymentMethod = '' | 'Pix' | 'Cartão' | 'Dinheiro'

const formatPrice = (price: number | null | undefined) =>
  price == null
    ? 'valor a confirmar'
    : price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

const getInitialCart = (): CartLine[] => {
  try {
    const value = localStorage.getItem('nexhouse-cart-v3')
    return value ? JSON.parse(value) : []
  } catch {
    return []
  }
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <span className={`brand-lockup ${compact ? 'compact' : ''}`} aria-label="NexHouse Food House">
      <span className="brand-logo-wrap">
        <img className="brand-logo" src="/nexhouse-logo.jpeg" alt="" aria-hidden="true" />
      </span>
      <span className="brand-copy">
        <strong>NexHouse</strong>
        <small>Food House</small>
      </span>
    </span>
  )
}

function ProductCard({
  product,
  index,
  selectedSize,
  onSizeChange,
  onAdd,
  compact = false,
}: {
  product: Product
  index: number
  selectedSize?: PizzaSize
  onSizeChange: (size: PizzaSize) => void
  onAdd: () => void
  compact?: boolean
}) {
  const defaultSize = product.prices
    ? pizzaSizes.find((size) => product.prices?.[size] != null) ?? 'G'
    : undefined
  const chosenSize = selectedSize ?? defaultSize
  const unitPrice = getProductPrice(product, chosenSize)
  const isSoon = product.status === 'soon'
  const availablePrices = product.prices
    ? pizzaSizes.map((size) => product.prices?.[size]).filter((value): value is number => value != null)
    : []
  const fromPrice = availablePrices.length ? Math.min(...availablePrices) : product.price

  return (
    <article className={`product-card ${isSoon ? 'is-soon' : ''} ${compact ? 'is-compact' : ''}`} data-kind={product.kind}>
      <div className="product-visual">
        {product.image ? (
          <img className="product-image" src={product.image} alt={product.name} loading="lazy" />
        ) : (
          <span className="product-symbol">{product.symbol}</span>
        )}
        <span className="product-code">NEX / {String(index + 1).padStart(2, '0')}</span>
        {product.badge && <span className="product-badge">{product.badge}</span>}
        {isSoon && <span className="soon-badge">em breve</span>}
      </div>
      <div className="product-body">
        <div className="product-top">
          <h4 className="product-name">{product.name}</h4>
          <span className="product-price">
            {product.prices && !selectedSize && fromPrice != null ? `a partir de ${formatPrice(fromPrice)}` : formatPrice(unitPrice)}
          </span>
        </div>
        <p className="product-description">{product.description}</p>

        {product.prices && !compact && (
          <div className="size-picker" aria-label={`Tamanho da pizza ${product.name}`}>
            {pizzaSizes.map((size) => {
              const sizePrice = getProductPrice(product, size)
              if (sizePrice == null) return null
              return (
                <button
                  type="button"
                  key={size}
                  className={chosenSize === size ? 'selected' : ''}
                  onClick={() => onSizeChange(size)}
                  aria-pressed={chosenSize === size}
                  title={`${size} · ${pizzaSizeLabels[size]} · ${formatPrice(sizePrice)}`}
                >
                  <span>{size}</span>
                  <small>{pizzaSizeLabels[size]}</small>
                  <b>{formatPrice(sizePrice).replace('R$', '').trim()}</b>
                </button>
              )
            })}
          </div>
        )}

        <div className="product-actions">
          <span className={`status ${isSoon ? 'soon' : unitPrice == null ? 'pending' : ''}`}>
            {isSoon ? 'em breve' : unitPrice == null ? 'confirmar valor' : compact && product.prices ? 'escolha o tamanho' : 'disponível'}
          </span>
          <button
            type="button"
            className="add-btn"
            onClick={onAdd}
            aria-label={isSoon ? `${product.name} em breve` : `Adicionar ${product.name}`}
            disabled={isSoon}
          >
            {isSoon ? <Clock3 size={15} /> : <Plus size={16} />}
          </button>
        </div>
      </div>
    </article>
  )
}

function App() {
  const [activeCategory, setActiveCategory] = useState<CategoryId>('traditional')
  const [query, setQuery] = useState('')
  const [cart, setCart] = useState<CartLine[]>(getInitialCart)
  const [cartOpen, setCartOpen] = useState(false)
  const [note, setNote] = useState('')
  const [deliveryArea, setDeliveryArea] = useState('')
  const [fulfillment, setFulfillment] = useState<Fulfillment>('delivery')
  const [customerName, setCustomerName] = useState('')
  const [address, setAddress] = useState('')
  const [addressNumber, setAddressNumber] = useState('')
  const [complement, setComplement] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('')
  const [changeFor, setChangeFor] = useState('')
  const [toast, setToast] = useState('')
  const [selectedSizes, setSelectedSizes] = useState<Record<string, PizzaSize>>({})
  const toastTimer = useRef<number | null>(null)

  const visibleProducts = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase('pt-BR')
    return products.filter(
      (product) => !normalized || `${product.name} ${product.description}`.toLocaleLowerCase('pt-BR').includes(normalized),
    )
  }, [query])

  const visibleCategories = useMemo(
    () => categories.filter((category) => visibleProducts.some((product) => product.category === category.id)),
    [visibleProducts],
  )

  const menuCategories = useMemo(
    () => categories.filter((category) => products.some((product) => product.category === category.id)),
    [],
  )

  const featuredProducts = useMemo(() => products.filter((product) => product.featured && product.status !== 'soon').slice(0, 8), [])

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)
  const knownSubtotal = cart.reduce((sum, item) => sum + (item.unitPrice ?? 0) * item.quantity, 0)
  const hasPendingPrice = cart.some((item) => item.unitPrice == null)
  const deliveryFee = fulfillment === 'delivery' && deliveryArea ? deliveryFees[deliveryArea] : 0
  const knownTotal = knownSubtotal + deliveryFee

  useEffect(() => {
    localStorage.setItem('nexhouse-cart-v3', JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    if (!cartOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setCartOpen(false)
    }
    document.body.classList.add('cart-is-open')
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.classList.remove('cart-is-open')
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [cartOpen])

  useEffect(() => () => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
  }, [])

  const showToast = (message: string) => {
    setToast(message)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(''), 2600)
  }

  const addToCart = (product: Product) => {
    if (product.status === 'soon') return showToast('Este item entra no cardápio em breve.')

    const defaultSize = product.prices
      ? pizzaSizes.find((size) => product.prices?.[size] != null) ?? 'G'
      : undefined
    const selectedSize = product.prices ? (selectedSizes[product.id] ?? defaultSize) : undefined
    const unitPrice = getProductPrice(product, selectedSize)
    const lineId = `${product.id}-${selectedSize ?? 'unit'}`

    setCart((current) => {
      const existing = current.find((item) => item.lineId === lineId)
      if (existing) {
        return current.map((item) =>
          item.lineId === lineId ? { ...item, unitPrice, quantity: item.quantity + 1 } : item,
        )
      }
      return [...current, { ...product, selectedSize, unitPrice, lineId, quantity: 1 }]
    })

    showToast(`${product.name}${selectedSize ? ` · ${selectedSize}` : ''} adicionado ao pedido`)
  }

  const changeQuantity = (lineId: string, amount: number) =>
    setCart((current) =>
      current.flatMap((item) => {
        if (item.lineId !== lineId) return [item]
        const quantity = item.quantity + amount
        return quantity > 0 ? [{ ...item, quantity }] : []
      }),
    )

  const removeLine = (lineId: string) => setCart((current) => current.filter((item) => item.lineId !== lineId))

  const clearCart = () => {
    setCart([])
    showToast('Pedido limpo.')
  }

  const jumpToCategory = (id: CategoryId) => {
    setActiveCategory(id)
    document.getElementById(`category-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleCheckout = () => {
    if (!cart.length) return showToast('Adicione pelo menos um item ao pedido.')
    if (fulfillment === 'delivery' && !deliveryArea) return showToast('Selecione a região de entrega.')
    if (fulfillment === 'delivery' && !address.trim()) return showToast('Informe a rua ou endereço para entrega.')
    if (fulfillment === 'delivery' && !addressNumber.trim()) return showToast('Informe o número do endereço.')

    const lines = cart
      .map((item) => {
        const priceText = item.unitPrice == null
          ? 'VALOR A CONFIRMAR'
          : formatPrice(item.unitPrice * item.quantity)
        return `• ${item.quantity}x ${item.name}${item.selectedSize ? ` (${item.selectedSize} · ${pizzaSizeLabels[item.selectedSize]})` : ''} — ${priceText}`
      })
      .join('\n')

    const deliveryBlock = fulfillment === 'delivery'
      ? `Entrega\nRegião: ${deliveryArea}\nEndereço: ${address.trim()}, ${addressNumber.trim()}${complement.trim() ? ` — ${complement.trim()}` : ''}\nTaxa: ${formatPrice(deliveryFee)}`
      : `Retirada no local\n${STORE.address}`

    const totalBlock = hasPendingPrice
      ? `Subtotal conhecido: ${formatPrice(knownSubtotal)}\n${fulfillment === 'delivery' ? `Taxa de entrega: ${formatPrice(deliveryFee)}\n` : ''}Total parcial: ${formatPrice(knownTotal)}\n⚠️ Há item(ns) com valor a confirmar.`
      : `Subtotal: ${formatPrice(knownSubtotal)}\n${fulfillment === 'delivery' ? `Taxa de entrega: ${formatPrice(deliveryFee)}\n` : ''}Total: ${formatPrice(knownTotal)}`

    const customerBlock = [
      customerName.trim() ? `Nome: ${customerName.trim()}` : '',
      paymentMethod ? `Pagamento: ${paymentMethod}` : '',
      paymentMethod === 'Dinheiro' && changeFor.trim() ? `Troco para: R$ ${changeFor.trim()}` : '',
    ].filter(Boolean).join('\n')

    const message = [
      `Olá, ${STORE.name}! Quero fazer este pedido:`,
      lines,
      deliveryBlock,
      totalBlock,
      customerBlock,
      note.trim() ? `Observações: ${note.trim()}` : '',
    ].filter(Boolean).join('\n\n')

    window.open(
      `https://wa.me/${STORE.whatsappNumber}?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer',
    )
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="container topbar-inner">
          <a className="wordmark" href="#top" aria-label="NexHouse início"><Brand /></a>
          <nav className="topnav" aria-label="Navegação principal">
            <a href="#destaques">Destaques</a>
            <a href="#cardapio">Cardápio</a>
            <button type="button" className="header-cart" onClick={() => setCartOpen(true)} aria-label={`Abrir pedido, ${totalItems} itens`}>
              <ShoppingBag size={15} /> Pedido
              {totalItems > 0 && <span className="cart-dot">{totalItems}</span>}
            </button>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="shop-intro">
          <div className="container shop-intro-grid">
            <div className="shop-intro-logo">
              <img src="/nexhouse-logo.jpeg" alt="NexHouse Food House" />
            </div>
            <div className="shop-intro-copy">
              <div className="open-line"><span className="open-dot" /> ABERTO HOJE · FEU ROSA</div>
              <h1>NexHouse <span>Food House</span></h1>
              <p>Seu rolê, nosso sabor. Escolha, monte o pedido e finalize direto no WhatsApp.</p>
              <div className="shop-actions">
                <a className="primary-btn" href="#cardapio">Ver cardápio <ArrowRight size={16} /></a>
                <button type="button" className="secondary-btn" onClick={() => setCartOpen(true)}>Meu pedido <ShoppingBag size={15} /></button>
              </div>
              <div className="shop-meta">
                <span><Check size={14} /> sem cadastro</span>
                <span><Store size={14} /> entrega e retirada</span>
                <span><Clock3 size={14} /> pedido pelo WhatsApp</span>
              </div>
            </div>
          </div>
        </section>

        <section className="signal-row">
          <div className="container signal-grid">
            <div className="signal"><Flame className="signal-icon" size={20} /><div><strong>Forno ligado</strong><span>P, M, G, GG e XG</span></div></div>
            <div className="signal"><Sparkles className="signal-icon" size={20} /><div><strong>Entrega calculada</strong><span>Taxa por região</span></div></div>
            <div className="signal"><Store className="signal-icon" size={20} /><div><strong>Feu Rosa</strong><span>Delivery e retirada</span></div></div>
          </div>
        </section>

        <section className="menu-section" id="cardapio">
          <div className="container">
            <div className="menu-tools">
              <div>
                <span className="eyebrow">escolha e peça</span>
                <h2>Cardápio NexHouse</h2>
              </div>
              <div className="search-wrap"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar pizza, batata, bebida..." aria-label="Buscar no cardápio" /></div>
            </div>

            <div className="category-nav" aria-label="Categorias do cardápio">
              {menuCategories.map((category) => (
                <button type="button" key={category.id} className={`category-btn ${activeCategory === category.id ? 'active' : ''}`} onClick={() => jumpToCategory(category.id)}>
                  {category.short}
                </button>
              ))}
            </div>

            {!query && featuredProducts.length > 0 && (
              <section className="featured-section" id="destaques">
                <div className="category-header featured-head">
                  <div><span className="eyebrow">para começar</span><h3>Destaques da casa</h3></div>
                  <span className="category-count">{featuredProducts.length} sugestões</span>
                </div>
                <div className="featured-scroll">
                  {featuredProducts.map((product, index) => (
                    <div className="featured-card-wrap" key={`featured-${product.id}`}>
                      <ProductCard
                        product={product}
                        index={index}
                        selectedSize={selectedSizes[product.id]}
                        onSizeChange={(size) => setSelectedSizes((current) => ({ ...current, [product.id]: size }))}
                        onAdd={() => {
                          if (product.prices && !selectedSizes[product.id]) {
                            jumpToCategory(product.category)
                            showToast('Escolha o tamanho da pizza antes de adicionar.')
                            return
                          }
                          addToCart(product)
                        }}
                        compact
                      />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {visibleCategories.length === 0 && <div className="empty-state">Nenhum item encontrado para “{query}”.</div>}

            {visibleCategories.map((category) => {
              const categoryProducts = visibleProducts.filter((product) => product.category === category.id)
              return (
                <section className="category-block" id={`category-${category.id}`} key={category.id}>
                  <div className="category-header"><h3>{category.label}</h3><span className="category-count">{categoryProducts.length} {categoryProducts.length === 1 ? 'opção' : 'opções'}</span></div>
                  <div className="product-grid">
                    {categoryProducts.map((product, index) => (
                      <ProductCard
                        product={product}
                        index={index}
                        key={product.id}
                        selectedSize={selectedSizes[product.id]}
                        onSizeChange={(size) => setSelectedSizes((current) => ({ ...current, [product.id]: size }))}
                        onAdd={() => addToCart(product)}
                      />
                    ))}
                  </div>
                </section>
              )
            })}
          </div>
        </section>

        <section className="visit" id="visite">
          <div className="container visit-layout">
            <div className="visit-copy">
              <span className="eyebrow">NexHouse em Feu Rosa</span>
              <h2>entrega ou retirada.<br /><span>você escolhe.</span></h2>
              <p>Escolha a forma de recebimento no carrinho e envie o pedido pronto para a NexHouse.</p>
              <div className="visit-details">
                <div className="detail"><Clock3 size={18} /><div><strong>Funcionamento</strong><span>{STORE.openingText}</span></div></div>
                <div className="detail"><MapPin size={18} /><div><strong>Onde estamos</strong><span>{STORE.address}</span></div></div>
              </div>
              <a className="text-link" href={`https://wa.me/${STORE.whatsappNumber}`} target="_blank" rel="noreferrer">Falar com a NexHouse <ArrowRight size={14} /></a>
            </div>
            <a className="map-card" href={STORE.mapsUrl} target="_blank" rel="noreferrer" aria-label="Abrir endereço da NexHouse no Google Maps">
              <LocateFixed className="map-pin" size={47} strokeWidth={1.2} />
              <div className="map-label"><strong>NexHouse</strong><span>abrir no Google Maps ↗</span></div>
            </a>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <span className="wordmark"><Brand compact /></span>
          <span className="footer-note">{STORE.address}</span>
          <span>© 2026 NexHouse</span>
        </div>
      </footer>

      <nav className="mobile-bottom-nav" aria-label="Navegação rápida">
        <a href="#top"><Home size={18} /><span>Início</span></a>
        <a href="#destaques"><Flame size={18} /><span>Destaques</span></a>
        <a href="#cardapio"><UtensilsCrossed size={18} /><span>Cardápio</span></a>
        <button type="button" onClick={() => setCartOpen(true)}><ShoppingBag size={18} /><span>Pedido</span>{totalItems > 0 && <b>{totalItems}</b>}</button>
      </nav>

      <div className={`float-cart ${totalItems === 0 || cartOpen ? 'hidden' : ''}`}>
        <span className="float-cart-text">{totalItems} {totalItems === 1 ? 'item' : 'itens'}</span>
        <span className="float-cart-total">{hasPendingPrice ? `${formatPrice(knownTotal)} + pendente` : formatPrice(knownTotal)}</span>
        <button type="button" className="primary-btn" onClick={() => setCartOpen(true)}>Ver pedido <ArrowRight size={15} /></button>
      </div>

      <div className={`cart-backdrop ${cartOpen ? 'open' : ''}`} onClick={() => setCartOpen(false)} aria-hidden="true" />
      <aside className={`cart-drawer ${cartOpen ? 'open' : ''}`} aria-label="Seu pedido" aria-hidden={!cartOpen}>
        <div className="cart-head">
          <div><span className="cart-kicker">NexHouse</span><h2>seu pedido <span className="category-count">· {totalItems} itens</span></h2></div>
          <button type="button" className="close-btn" onClick={() => setCartOpen(false)} aria-label="Fechar pedido"><X size={20} /></button>
        </div>

        <div className="cart-items">
          {cart.length === 0 ? (
            <div className="cart-empty"><ShoppingBag size={25} /><strong>Seu pedido começa aqui.</strong><span>Explore o cardápio e adicione seus favoritos.</span></div>
          ) : cart.map((item) => (
            <div className="cart-item" key={item.lineId}>
              <div className="cart-item-copy">
                <div className="cart-item-name">{item.name}{item.selectedSize ? ` · ${item.selectedSize}` : ''}</div>
                <div className={`cart-item-price ${item.unitPrice == null ? 'pending' : ''}`}>{formatPrice(item.unitPrice)} cada</div>
              </div>
              <div className="cart-item-controls">
                <div className="qty-controls">
                  <button type="button" onClick={() => changeQuantity(item.lineId, -1)} aria-label={`Remover uma unidade de ${item.name}`}><Minus size={12} /></button>
                  <span>{item.quantity}</span>
                  <button type="button" onClick={() => changeQuantity(item.lineId, 1)} aria-label={`Adicionar uma unidade de ${item.name}`}><Plus size={12} /></button>
                </div>
                <button type="button" className="remove-btn" onClick={() => removeLine(item.lineId)} aria-label={`Remover ${item.name} do pedido`}><Trash2 size={13} /></button>
              </div>
            </div>
          ))}
          {cart.length > 0 && <button type="button" className="clear-cart" onClick={clearCart}>Limpar pedido</button>}
        </div>

        <div className="cart-form">
          <div className="fulfillment-toggle" aria-label="Forma de recebimento">
            <button type="button" className={fulfillment === 'delivery' ? 'active' : ''} onClick={() => setFulfillment('delivery')}>Entrega</button>
            <button type="button" className={fulfillment === 'pickup' ? 'active' : ''} onClick={() => setFulfillment('pickup')}>Retirada</button>
          </div>

          <div className="field"><label htmlFor="customerName">Nome <span>opcional</span></label><input id="customerName" value={customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder="Seu nome" /></div>

          {fulfillment === 'delivery' && (
            <>
              <div className="field"><label htmlFor="area">Região de entrega</label><select id="area" value={deliveryArea} onChange={(event) => setDeliveryArea(event.target.value)}><option value="">Selecionar região</option>{Object.entries(deliveryFees).map(([area, fee]) => <option key={area} value={area}>{area} · {formatPrice(fee)}</option>)}</select></div>
              <div className="address-grid">
                <div className="field address-main"><label htmlFor="address">Rua / endereço</label><input id="address" value={address} onChange={(event) => setAddress(event.target.value)} placeholder="Ex.: Rua das Flores" /></div>
                <div className="field"><label htmlFor="addressNumber">Número</label><input id="addressNumber" value={addressNumber} onChange={(event) => setAddressNumber(event.target.value)} placeholder="123" inputMode="numeric" /></div>
              </div>
              <div className="field"><label htmlFor="complement">Complemento <span>opcional</span></label><input id="complement" value={complement} onChange={(event) => setComplement(event.target.value)} placeholder="Casa, apto, referência..." /></div>
            </>
          )}

          <div className="payment-grid">
            <div className="field"><label htmlFor="payment">Pagamento <span>opcional</span></label><select id="payment" value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value as PaymentMethod)}><option value="">Escolher depois</option><option value="Pix">Pix</option><option value="Cartão">Cartão</option><option value="Dinheiro">Dinheiro</option></select></div>
            {paymentMethod === 'Dinheiro' && <div className="field"><label htmlFor="changeFor">Troco para</label><input id="changeFor" value={changeFor} onChange={(event) => setChangeFor(event.target.value)} placeholder="Ex.: 100" inputMode="decimal" /></div>}
          </div>

          <div className="field"><label htmlFor="note">Observações <span>opcional</span></label><textarea id="note" value={note} onChange={(event) => setNote(event.target.value)} placeholder="Ex.: sem cebola, ponto de referência..." /></div>

          <div className="summary">
            <div><span>Subtotal conhecido</span><strong>{formatPrice(knownSubtotal)}</strong></div>
            <div><span>{fulfillment === 'delivery' ? 'Entrega' : 'Retirada'}</span><strong>{fulfillment === 'pickup' ? 'grátis' : deliveryArea ? formatPrice(deliveryFee) : 'selecione'}</strong></div>
            <div className="cart-total"><span>{hasPendingPrice ? 'Total parcial' : 'Total'}</span><strong>{formatPrice(knownTotal)}</strong></div>
            {hasPendingPrice && <div className="pending-warning">Há item(ns) sem preço cadastrado. O WhatsApp enviará esses valores como “a confirmar”.</div>}
          </div>

          <button type="button" className="primary-btn full-btn" onClick={handleCheckout} disabled={cart.length === 0}>Enviar pedido pelo WhatsApp <ArrowRight size={15} /></button>
          <small className="whatsapp-note">{STORE.whatsappDisplay} · você confere a mensagem antes de enviar</small>
        </div>
      </aside>

      <div className={`toast ${toast ? 'visible' : ''}`} role="status" aria-live="polite">{toast}</div>
    </div>
  )
}

export default App
