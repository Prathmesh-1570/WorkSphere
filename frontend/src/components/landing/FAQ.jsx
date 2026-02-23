import { useState } from 'react'
import { FiChevronDown } from 'react-icons/fi'

const items = [
  {
    q: 'Is there a free trial?',
    a: 'Yes, you can start with a free trial to explore core features.'
  },
  {
    q: 'Can small businesses use this?',
    a: 'Absolutely. WorkSphere is designed for startups, agencies, and growing teams.'
  },
  {
    q: 'Is data secure?',
    a: 'Yes, we follow secure access controls and modern data protection practices.'
  },
  {
    q: 'What support is available?',
    a: 'Email and priority support options are available based on your plan.'
  }
]

function FAQ() {
  const [openIndex, setOpenIndex] = useState(0)

  return (
    <section className="lp-section" id="resources">
      <div className="lp-section-head">
        <h2>Frequently asked questions</h2>
      </div>
      <div className="lp-faq">
        {items.map((item, index) => {
          const open = openIndex === index
          return (
            <article key={item.q} className={`lp-faq-item ${open ? 'open' : ''}`}>
              <button type="button" className="lp-faq-trigger" onClick={() => setOpenIndex(open ? -1 : index)}>
                <span>{item.q}</span>
                <FiChevronDown />
              </button>
              {open ? <p>{item.a}</p> : null}
            </article>
          )
        })}
      </div>
    </section>
  )
}

export default FAQ
