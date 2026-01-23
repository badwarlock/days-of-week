import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import Joi from 'joi'

const DAYS_OF_WEEK = [
  { id: 0, name: 'Понедельник' },
  { id: 1, name: 'Вторник' },
  { id: 2, name: 'Среда' },
  { id: 3, name: 'Четверг' },
  { id: 4, name: 'Пятница' },
  { id: 5, name: 'Суббота' },
  { id: 6, name: 'Воскресенье' },
]

const daySchema = Joi.object({
  dayNumber: Joi.number().required(),
  name: Joi.string().min(3).max(50).required().messages({
    'string.empty': 'Название обязательно для заполнения',
    'string.min': 'Название должно содержать минимум 3 символа',
    'string.max': 'Название должно содержать максимум 50 символов',
    'any.required': 'Название обязательно для заполнения'
  }),
  description: Joi.string().min(10).max(200).required().messages({
    'string.empty': 'Описание обязательно для заполнения',
    'string.min': 'Описание должно содержать минимум 10 символов',
    'string.max': 'Описание должно содержать максимум 200 символов',
    'any.required': 'Описание обязательно для заполнения'
  })
})

const submitDayData = async (dayData) => {
  await new Promise((resolve) => setTimeout(resolve, 1000 + Math.random() * 2000))

  if (Math.random() > 0.7) {
    throw new Error(`Ошибка отправки данных для дня ${dayData.dayNumber}`)
  }

  return { success: true, data: dayData }
}

function DaysOfWeekForm() {
  const [daysData, setDaysData] = useState(
    DAYS_OF_WEEK.map(day => ({
      dayNumber: day.id,
      name: '',
      description: ''
    }))
  )

  const [validationErrors, setValidationErrors] = useState(
    DAYS_OF_WEEK.map(() => ({}))
  )

  const mutations = [
    useMutation({ mutationKey: ['submitDay', 0], mutationFn: submitDayData }),
    useMutation({ mutationKey: ['submitDay', 1], mutationFn: submitDayData }),
    useMutation({ mutationKey: ['submitDay', 2], mutationFn: submitDayData }),
    useMutation({ mutationKey: ['submitDay', 3], mutationFn: submitDayData }),
    useMutation({ mutationKey: ['submitDay', 4], mutationFn: submitDayData }),
    useMutation({ mutationKey: ['submitDay', 5], mutationFn: submitDayData }),
    useMutation({ mutationKey: ['submitDay', 6], mutationFn: submitDayData }),
  ]

  const handleFieldChange = (dayIndex, field, value) => {
    setDaysData(prev => prev.map((day, idx) =>
      idx === dayIndex ? { ...day, [field]: value } : day
    ))

    const updatedDay = { ...daysData[dayIndex], [field]: value }
    const validation = daySchema.validate(updatedDay, { abortEarly: false })

    setValidationErrors(prev => {
      const newErrors = [...prev]
      if (validation.error) {
        const fieldErrors = {}
        validation.error.details.forEach(detail => {
          fieldErrors[detail.path[0]] = detail.message
        })
        newErrors[dayIndex] = fieldErrors
      } else {
        newErrors[dayIndex] = {}
      }
      return newErrors
    })
  }

  const validateAllDays = () => {
    const errors = []
    let isValid = true

    daysData.forEach((dayData, index) => {
      const validation = daySchema.validate(dayData, { abortEarly: false })
      if (validation.error) {
        isValid = false
        const fieldErrors = {}
        validation.error.details.forEach(detail => {
          fieldErrors[detail.path[0]] = detail.message
        })
        errors[index] = fieldErrors
      } else {
        errors[index] = {}
      }
    })

    setValidationErrors(errors)
    return isValid
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateAllDays()) {
      return
    }

    daysData.forEach((dayData, index) => {
      mutations[index].mutate(dayData)
    })
  }

  const isAnyMutationLoading = mutations.some(m => m.isPending)

  return (
    <div style={{ fontFamily: 'Arial, sans-serif' }}>
      <form onSubmit={handleSubmit}>
        {DAYS_OF_WEEK.map((day, dayIndex) => {
          const dayData = daysData[dayIndex]
          const errors = validationErrors[dayIndex]
          const mutation = mutations[dayIndex]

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
            statusText = 'Успешно отправлено'
          } else if (mutation.isError) {
            status = 'error'
            statusColor = '#dc3545'
            statusText = `Ошибка: ${mutation.error.message}`
          }

          return (
            <div
              key={day.id}
              style={{
                marginBottom: '30px',
                padding: '20px',
                border: '2px solid #ddd',
                borderRadius: '8px',
                backgroundColor: status === 'success' ? '#d4edda' : status === 'error' ? '#f8d7da' : '#f8f9fa'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                <h3 style={{ margin: 0, color: '#333' }}>{day.name}</h3>
                <div style={{ color: statusColor, fontWeight: 'bold', fontSize: '14px' }}>
                  {statusText}
                </div>
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold', fontSize: '14px' }}>
                  Название:
                </label>
                <input
                  type="text"
                  value={dayData.name}
                  onChange={(e) => handleFieldChange(dayIndex, 'name', e.target.value)}
                  style={{
                    padding: '10px 12px',
                    fontSize: '16px',
                    border: errors.name ? '2px solid #dc3545' : '1px solid #ccc',
                    borderRadius: '4px',
                    width: '100%',
                    boxSizing: 'border-box'
                  }}
                  placeholder="Введите название (мин. 3 символа)"
                />
                {errors.name && (
                  <div style={{ color: '#dc3545', fontSize: '13px', marginTop: '4px' }}>
                    {errors.name}
                  </div>
                )}
              </div>

              <div style={{ marginBottom: mutation.isError ? '15px' : '0' }}>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: 'bold', fontSize: '14px' }}>
                  Описание:
                </label>
                <textarea
                  value={dayData.description}
                  onChange={(e) => handleFieldChange(dayIndex, 'description', e.target.value)}
                  style={{
                    padding: '10px 12px',
                    fontSize: '16px',
                    border: errors.description ? '2px solid #dc3545' : '1px solid #ccc',
                    borderRadius: '4px',
                    width: '100%',
                    minHeight: '80px',
                    resize: 'vertical',
                    boxSizing: 'border-box'
                  }}
                  placeholder="Введите описание (мин. 10 символов)"
                />
                {errors.description && (
                  <div style={{ color: '#dc3545', fontSize: '13px', marginTop: '4px' }}>
                    {errors.description}
                  </div>
                )}
              </div>

              {mutation.isError && (
                <button
                  type="button"
                  onClick={() => mutation.mutate(dayData)}
                  disabled={mutation.isPending}
                  style={{
                    padding: '10px 20px',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    color: 'white',
                    backgroundColor: mutation.isPending ? '#999' : '#dc3545',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: mutation.isPending ? 'not-allowed' : 'pointer',
                    width: '100%'
                  }}
                >
                  {mutation.isPending ? 'Отправка...' : 'Попробовать снова'}
                </button>
              )}
            </div>
          )
        })}

        <button
          type="submit"
          disabled={isAnyMutationLoading}
          style={{
            padding: '14px 28px',
            fontSize: '18px',
            fontWeight: 'bold',
            color: 'white',
            backgroundColor: isAnyMutationLoading ? '#999' : '#007bff',
            border: 'none',
            borderRadius: '6px',
            cursor: isAnyMutationLoading ? 'not-allowed' : 'pointer',
            width: '100%',
            marginTop: '10px'
          }}
        >
          {isAnyMutationLoading ? 'Отправка...' : 'Отправить все дни'}
        </button>
      </form>
    </div>
  )
}

export default DaysOfWeekForm
