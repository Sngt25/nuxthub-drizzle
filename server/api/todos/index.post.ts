export default eventHandler(async (event) => {
  const { title } = await readBody(event)

  const todo = await useDrizzle()
    .insert(tables.todos)
    .values({
      title,
      completed: false,
      createdAt: new Date()
    })
    .returning()
    .get()

  return todo
})
