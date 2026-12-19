import { createFileRoute } from '@tanstack/react-router'
import { ProductCatalogue } from '../components/ProductCatalogue'

export const Route = createFileRoute('/products')({
  component: ProductCatalogue,
})
