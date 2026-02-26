import { supabase } from './supabaseClient'

export default function TestConnection() {
  async function test() {
    const { data, error } = await supabase
      .from('clubs')
      .select('*')

    console.log('DATA:', data)
    console.log('ERROR:', error)
  }

  test()

  return <div>Testing Supabase...</div>
}
