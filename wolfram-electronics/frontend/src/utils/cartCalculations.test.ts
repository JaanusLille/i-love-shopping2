
// Ostukorvi  esialgsed testid: 

// import react from 'react'
import { describe, it, expect } from 'vitest'
import { getTotalPrice, getTotalItems } from './cartCalculations'

describe('cartCalculations', () => {

  // This function calculates the total monetary value of all items in the cart by summing up (price × quantity) for each item.
  describe('getTotalPrice', () => {
    it('returns 0 for empty items', () => {
      expect(getTotalPrice([])).toBe(0)
    })

    it('returns price * quantity for a single item', () => {
      expect(getTotalPrice([{ price: 10, quantity: 2 }])).toBe(20)
    })

    it('returns sum of (price * quantity) for multiple items', () => {
      expect(
        getTotalPrice([
          { price: 100, quantity: 1 },
          { price: 25.5, quantity: 2 },
          { price: 5, quantity: 3 },
        ])
      ).toBe(100 + 51 + 15)
    })

    it('handles decimal prices correctly', () => {
      expect(getTotalPrice([{ price: 99.99, quantity: 2 }])).toBe(199.98)
    })
  })


  // This function counts the total number of items in the cart

  describe('getTotalItems', () => {
    it('returns 0 for empty items', () => {
      // expect(getTotalItems().toBe(0)
      expect(getTotalItems([])).toBe(0)
    })

    it('returns quantity for a single item', () => {
      expect(getTotalItems([{ quantity: 3 }])).toBe(3)
    })

    it('returns sum of quantities for multiple items', () => {
      expect(
        getTotalItems([{ quantity: 1 }, { quantity: 2 }, { quantity: 5 }])
      ).toBe(8)
    })
  })
})
