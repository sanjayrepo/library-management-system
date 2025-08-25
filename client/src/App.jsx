import { useState } from 'react'
import './App.css'
import { useBooks, useCheckout, useReturn } from './hooks/useBooks'

function BooksList() {
  const [page, setPage] = useState(1)
  const limit = 10
  const { data, isLoading, isError } = useBooks(page, limit)

  if (isLoading) return <p>Loading...</p>
  if (isError) return <p>Error loading books</p>

  return (
    <div>
      <h2>Available Books</h2>
      <ul>
        {data.items.map((b) => (
          <li key={b._id}>
            <strong>{b.title}</strong> by {b.author}
          </li>
        ))}
      </ul>
      <div style={{ display: 'flex', gap: 8 }}>
        <button disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Prev</button>
        <span>Page {data.page} of {Math.ceil(data.total / data.limit) || 1}</span>
        <button disabled={data.items.length < limit} onClick={() => setPage((p) => p + 1)}>Next</button>
      </div>
    </div>
  )
}

function CheckoutForm() {
  const [bookId, setBookId] = useState('')
  const [userId, setUserId] = useState('')
  const checkout = useCheckout()

  return (
    <form onSubmit={(e) => { e.preventDefault(); checkout.mutate({ bookId, userId }) }} style={{ display: 'grid', gap: 8 }}>
      <h2>Checkout</h2>
      <input placeholder="Book ID" value={bookId} onChange={(e) => setBookId(e.target.value)} />
      <input placeholder="User ID" value={userId} onChange={(e) => setUserId(e.target.value)} />
      <button type="submit" disabled={checkout.isPending}>Checkout</button>
      {checkout.isError && <p style={{ color: 'red' }}>Failed to checkout</p>}
      {checkout.isSuccess && <p style={{ color: 'green' }}>Checked out!</p>}
    </form>
  )
}

function ReturnForm() {
  const [bookId, setBookId] = useState('')
  const ret = useReturn()
  return (
    <form onSubmit={(e) => { e.preventDefault(); ret.mutate({ bookId }) }} style={{ display: 'grid', gap: 8 }}>
      <h2>Return</h2>
      <input placeholder="Book ID" value={bookId} onChange={(e) => setBookId(e.target.value)} />
      <button type="submit" disabled={ret.isPending}>Return</button>
      {ret.isError && <p style={{ color: 'red' }}>Failed to return</p>}
      {ret.isSuccess && <p style={{ color: 'green' }}>Returned!</p>}
    </form>
  )
}

export default function App() {
  return (
    <div style={{ display: 'grid', gap: 24, maxWidth: 720, margin: '0 auto', padding: 16 }}>
      <h1>Library</h1>
      <BooksList />
      <CheckoutForm />
      <ReturnForm />
    </div>
  )
}

