import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { randomUUID } from 'node:crypto'
import { chromium } from 'playwright'

const host=spawn(process.execPath,['src/demo.mjs'],{env:{...process.env,PORT:'0'},stdio:['ignore','pipe','inherit']})
let browser
try {
  const url=(await once(host.stdout,'data'))[0].toString().trim()
  browser=await chromium.launch()
  const page=await browser.newPage()
  page.setDefaultTimeout(12000)
  const marker=randomUUID()
  const wires=[]
  page.on('request',r=>wires.push(r.postData()??''))
  page.on('response',r=>{if(r.url().endsWith('/call'))wires.push(r.text())})
  await page.addInitScript(()=>{
    if(top===window){
      window.trace=[]
      addEventListener('message',event=>window.trace.push(JSON.stringify(event.data)))
    }
  })
  await page.goto(url)
  const panel=page.frameLocator('iframe')
  const ask=async(q,expected)=>{
    await panel.getByLabel('Question').fill(q)
    await panel.getByRole('button',{name:'Ask'}).click()
    await panel.getByText(expected,{exact:true}).waitFor()
  }
  await page.getByText('Open panel').click()
  await ask('Where is basil? '+marker,'Basil is in the East house, sensor H-42.')
  await ask('Next visit?','Basil is scheduled for Tuesday at 09:00.')
  const leak=value=>value.includes(marker)||value.includes('H-42')||value.includes('Tuesday at 09:00')
  const trace=await page.evaluate(()=>window.trace)
  assert.equal(trace.some(leak),false)
  assert.equal((await Promise.all(wires)).some(leak),false)
  assert.equal(await page.evaluate(()=>document.querySelector('iframe').contentDocument),null)
  await page.evaluate(value=>window.postMessage({probe:value},location.origin),marker)
  await page.waitForFunction(value=>window.trace.some(line=>line.includes(value)),marker)
  await panel.getByText('Reset').click()
  await ask('Next visit?','Choose basil or mint to begin.')
  await page.getByText('Close panel').click()
  assert.equal(await page.locator('iframe').count(),0)
  console.log('PASS: joined answer, parent and HTTP marker scan, positive control, reset, close')
} finally {
  await browser?.close()
  host.kill()
}
