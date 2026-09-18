export type CategoryId = 'traditional' | 'special' | 'sweet' | 'potato' | 'drink'
export type ProductKind = 'pizza' | 'side' | 'drink'
export type PizzaSize = 'G' | 'GG' | 'XG'
export type ProductStatus = 'available' | 'soon'

export type Product = {
  id: string
  name: string
  description: string
  category: CategoryId
  kind: ProductKind
  symbol: string
  image?: string
  status?: ProductStatus
  badge?: string
  featured?: boolean
  price?: number | null
  prices?: Partial<Record<PizzaSize, number | null>>
}

export type CartLine = Product & {
  quantity: number
  selectedSize?: PizzaSize
  unitPrice: number | null
  lineId: string
}

export const categories: { id: CategoryId; label: string; short: string }[] = [
  { id: 'traditional', label: 'Pizzas tradicionais', short: 'Pizzas' },
  { id: 'special', label: 'Pizzas especiais', short: 'Especiais' },
  { id: 'sweet', label: 'Pizzas doces', short: 'Doces' },
  { id: 'potato', label: 'Batatas', short: 'Batatas' },
  { id: 'drink', label: 'Bebidas', short: 'Bebidas' },
]

export const pizzaSizes: PizzaSize[] = ['G', 'GG', 'XG']

export const pizzaSizeLabels: Record<PizzaSize, string> = {
  G: '8 fatias',
  GG: '10 fatias',
  XG: '12 fatias',
}

export const deliveryFees: Record<string, number> = {
  'Feu Rosa / Vila Nova': 1.99,
  'Nova Zelândia': 2.99,
  'Alterosas': 3.99,
  'Praia da Baleia / Ourimar': 4.99,
  'Portal Jacaraípe': 5.99,
  'Parque Jacaraípe / São Patrício': 6.99,
  'Residencial Jacaraípe / Costa Dourada / Jardim Atlântico / Manguinhos / Civit II': 9.99,
}

const pizza = (
  id: string,
  name: string,
  category: 'traditional' | 'special' | 'sweet',
  description: string,
  prices: Record<PizzaSize, number>,
  options: Pick<Product, 'badge' | 'featured' | 'image'> = {},
): Product => ({
  id,
  name,
  description,
  category,
  kind: 'pizza',
  symbol: '🍕',
  prices,
  status: 'available',
  ...options,
})

export const products: Product[] = [
  // PIZZAS TRADICIONAIS — sequência oficial NexHouse
  pizza('trad-mucarela', 'Muçarela', 'traditional',
    'Molho, muçarela, azeitona e orégano.',
    { G: 51, GG: 67, XG: 77 },
    { featured: true, badge: 'Clássica', image: '/products/mucarela.png' },
  ),
  pizza('trad-calabresa', 'Calabresa', 'traditional',
    'Molho, muçarela, calabresa, cebola, azeitona e orégano.',
    { G: 52, GG: 66, XG: 76 },
    { featured: true, badge: 'Destaque', image: '/products/calabresa.png' },
  ),
  pizza('trad-portuguesa', 'Portuguesa', 'traditional',
    'Molho, muçarela, presunto, calabresa, ovos, tomate, cebola, azeitona e orégano.',
    { G: 56, GG: 68, XG: 78 },
  ),
  pizza('trad-frango-catupiry', 'Frango com Catupiry', 'traditional',
    'Molho, muçarela, frango desfiado, Catupiry, azeitona e orégano.',
    { G: 58, GG: 68, XG: 78 },
    { featured: true, badge: 'Destaque', image: '/products/frango-catupiry.png' },
  ),
  pizza('trad-bacon', 'Bacon', 'traditional',
    'Molho, muçarela, bacon em cubos, azeitona e orégano.',
    { G: 58, GG: 68, XG: 78 },
  ),
  pizza('trad-marguerita', 'Marguerita', 'traditional',
    'Molho, muçarela, tomate, manjericão, parmesão, azeitona e orégano.',
    { G: 51, GG: 67, XG: 77 },
  ),
  pizza('trad-4-queijos', 'Quatro Queijos', 'traditional',
    'Molho, muçarela, Catupiry, cheddar, parmesão, azeitona e orégano.',
    { G: 52, GG: 68, XG: 78 },
  ),
  pizza('trad-milho-bacon', 'Milho com Bacon', 'traditional',
    'Molho, muçarela, milho, bacon, azeitona e orégano.',
    { G: 58, GG: 68, XG: 78 },
  ),
  pizza('trad-lombinho', 'Lombinho', 'traditional',
    'Molho, muçarela, lombo canadense, azeitona e orégano.',
    { G: 59, GG: 69, XG: 79 },
  ),
  pizza('trad-napolitana', 'Napolitana', 'traditional',
    'Molho, muçarela, tomate, azeitona, azeite e orégano.',
    { G: 57, GG: 67, XG: 77 },
  ),

  // PIZZAS ESPECIAIS — somente os 5 sabores definidos para a abertura
  pizza('esp-frambacon', 'Frambacon', 'special',
    'Molho, muçarela, frango desfiado, Catupiry, bacon em cubos, azeitona e orégano.',
    { G: 62, GG: 72, XG: 82 },
    { featured: true, badge: 'Nex destaque' },
  ),
  pizza('esp-calabresa-cream', 'Calabresa Cream', 'special',
    'Molho, muçarela, calabresa, cream cheese, azeitona e alho frito.',
    { G: 54, GG: 67, XG: 77 },
    { featured: true, badge: 'Especial', image: '/products/calabresa-cream.png' },
  ),
  pizza('esp-frango-cheddar-bacon', 'Frango Cheddar Bacon', 'special',
    'Molho, muçarela, frango desfiado, cheddar e bacon.',
    { G: 60, GG: 70, XG: 80 },
  ),
  pizza('esp-lombo-bbq', 'Lombo BBQ', 'special',
    'Molho, muçarela, lombinho, bacon, cebola e barbecue.',
    { G: 63, GG: 73, XG: 83 },
  ),
  pizza('esp-nexhouse', 'NexHouse', 'special',
    'A pizza assinatura da casa.',
    { G: 68, GG: 78, XG: 88 },
    { featured: true, badge: 'Assinatura' },
  ),

  // PIZZAS DOCES
  pizza('doce-chocolate', 'Chocolate', 'sweet',
    'Chocolate cremoso sobre a massa da casa.',
    { G: 56, GG: 68, XG: 78 },
  ),
  pizza('doce-brigadeiro', 'Brigadeiro', 'sweet',
    'Brigadeiro cremoso e granulado.',
    { G: 56, GG: 68, XG: 78 },
  ),
  pizza('doce-banana-canela', 'Banana com Canela', 'sweet',
    'Massa da casa, muçarela, banana, leite condensado e canela.',
    { G: 60, GG: 70, XG: 80 },
    { featured: true, badge: 'Doce' },
  ),
  pizza('doce-romeu-julieta', 'Romeu e Julieta', 'sweet',
    'Massa da casa, muçarela e goiabada.',
    { G: 56, GG: 68, XG: 78 },
  ),

  // BATATAS — somente as 2 opções da abertura
  { id: 'batata-frita-500', name: 'Batata Frita 500 g', description: 'Porção de batata frita crocante.', category: 'potato', kind: 'side', price: 20, symbol: '🍟' },
  { id: 'batata-turbinada', name: 'Batata Frita Turbinada', description: '500 g de batata frita, cheddar e bacon.', category: 'potato', kind: 'side', price: 28, symbol: '🍟', featured: true, badge: 'Destaque' },

  // BEBIDAS — tamanhos definidos para a abertura
  { id: 'agua-sem-gas', name: 'Água sem gás', description: 'Garrafa individual.', category: 'drink', kind: 'drink', price: 2.99, symbol: '💧' },
  { id: 'agua-com-gas', name: 'Água com gás', description: 'Garrafa individual.', category: 'drink', kind: 'drink', price: 3.99, symbol: '💧' },
  { id: 'refri-lata', name: 'Refrigerante lata', description: 'Sabores disponíveis no dia.', category: 'drink', kind: 'drink', price: 5.49, symbol: '🥤' },
  { id: 'refri-15', name: 'Refrigerante 1,5 L', description: 'Sabores disponíveis no dia.', category: 'drink', kind: 'drink', price: 12.99, symbol: '🥤' },
  { id: 'refri-2l', name: 'Refrigerante sabores 2 L', description: 'Sabores disponíveis no dia.', category: 'drink', kind: 'drink', price: 13.99, symbol: '🥤' },
  { id: 'uai-2l', name: 'UAI 2 L', description: 'Refrigerante UAI.', category: 'drink', kind: 'drink', price: 7.99, symbol: '🥤' },
  { id: 'coca-2l', name: 'Coca-Cola 2 L', description: 'Coca-Cola 2 litros.', category: 'drink', kind: 'drink', price: 14.99, symbol: '🥤', featured: true, badge: 'Gelada' },
]

export const getProductPrice = (product: Product, size?: PizzaSize): number | null => {
  if (product.prices) {
    const fallback = pizzaSizes.find((candidate) => product.prices?.[candidate] != null)
    return product.prices[size ?? fallback ?? 'G'] ?? null
  }
  return product.price ?? null
}
