import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'

const DAYS_OF_WEEK = [
  { id: 0, name: 'Понедельник' },
  { id: 1, name: 'Вторник' },
  { id: 2, name: 'Среда' },
  { id: 3, name: 'Четверг' },
  { id: 4, name: 'Пятница' },
  { id: 5, name: 'Суббота' },
  { id: 6, name: 'Воскресенье' },
]

const submitDayData = async (dayData) => {
  await new Promise((resolve) => setTimeout(resolve, 1000 + Math.random() * 2000))

  if (Math.random() > 0.7) {
    throw new Error(`Ошибка отправки данных для дня ${dayData.dayNumber}`)
  }

  return { success: true, data: dayData }
}

function DaysOfWeekForm() {
  const [selectedDay, setSelectedDay] = useState(0)
  const [daysData, setDaysData] = useState(
    DAYS_OF_WEEK.map(day => ({
      dayNumber: day.id,
      name: '',
      description: ''
    }))
  )

  const mutations = DAYS_OF_WEEK.map((day) =>
    useMutation({
      mutationKey: ['submitDay', day.id],
      mutationFn: submitDayData,
    })
  )

  const handleFieldChange = (field, value) => {
    setDaysData(prev => prev.map((day, idx) =>
      idx === selectedDay ? { ...day, [field]: value } : day
    ))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    daysData.forEach((dayData, index) => {
      mutations[index].mutate(dayData)
    })
  }

  const currentDayData = daysData[selectedDay]
  const isAnyMutationLoading = mutations.some(m => m.isPending)

  return (
    <div style={{ fontFamily: 'Arial, sans-serif' }}>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
            Выберите день недели:
          </label>
          <select
            value={selectedDay}
            onChange={(e) => setSelectedDay(Number(e.target.value))}
            style={{
              padding: '8px 12px',
              fontSize: '16px',
              border: '1px solid #ccc',
              borderRadius: '4px',
              width: '100%',
              maxWidth: '300px'
            }}
          >
            {DAYS_OF_WEEK.map((day) => (
              <option key={day.id} value={day.id}>
                {day.name}
              </option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
            Название:
          </label>
          <input
            type="text"
            value={currentDayData.name}
            onChange={(e) => handleFieldChange('name', e.target.value)}
            style={{
              padding: '8px 12px',
              fontSize: '16px',
              border: '1px solid #ccc',
              borderRadius: '4px',
              width: '100%',
              maxWidth: '500px'
            }}
            placeholder="Введите название"
          />
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
            Описание:
          </label>
          <textarea
            value={currentDayData.description}
            onChange={(e) => handleFieldChange('description', e.target.value)}
            style={{
              padding: '8px 12px',
              fontSize: '16px',
              border: '1px solid #ccc',
              borderRadius: '4px',
              width: '100%',
              maxWidth: '500px',
              minHeight: '100px',
              resize: 'vertical'
            }}
            placeholder="Введите описание"
          />
        </div>

        <button
          type="submit"
          disabled={isAnyMutationLoading}
          style={{
            padding: '12px 24px',
            fontSize: '16px',
            fontWeight: 'bold',
            color: 'white',
            backgroundColor: isAnyMutationLoading ? '#999' : '#007bff',
            border: 'none',
            borderRadius: '4px',
            cursor: isAnyMutationLoading ? 'not-allowed' : 'pointer',
          }}
        >
          {isAnyMutationLoading ? 'Отправка...' : 'Отправить все дни'}
        </button>
      </form>

      <div style={{ marginTop: '40px' }}>
        <h2>Статусы отправки:</h2>
        <div style={{ display: 'grid', gap: '10px' }}>
          {DAYS_OF_WEEK.map((day, index) => {
            const mutation = mutations[index]
            const dayData = daysData[index]

            let status = 'pending'
            let statusColor = '#666'
            let statusText = 'Ожидание'

            if (mutation.isPending) {
              status = 'loading'
              statusColor = '#007bff'
              statusText = 'Отправка...'
            } else if (mutation.isSuccess) {
              status = 'success'
              statusColor = '#28a745'
              statusText = 'Успешно'
            } else if (mutation.isError) {
              status = 'error'
              statusColor = '#dc3545'
              statusText = `Ошибка: ${mutation.error.message}`
            }

            return (
              <div
                key={day.id}
                style={{
                  padding: '12px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  backgroundColor: status === 'success' ? '#d4edda' : status === 'error' ? '#f8d7da' : '#f8f9fa'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <strong>{day.name}</strong>
                    {dayData.name && <span> - {dayData.name}</span>}
                  </div>
                  <div style={{ color: statusColor, fontWeight: 'bold' }}>
                    {statusText}
                  </div>
                </div>
                {dayData.description && (
                  <div style={{ marginTop: '8px', fontSize: '14px', color: '#666' }}>
                    {dayData.description}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default DaysOfWeekForm
