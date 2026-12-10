const rootId = 'root-father'
const branches = [
  { id:'nabbeza', name:'Nabbeza', spouse:'Pareeth KMP', children:['Siyad','Shibu','Shiyas','Sairaj','Shaji'] },
  { id:'ebrahim', name:'Ebrahim', spouse:'Khadija', children:[['Hashim','Kuttayi'],['Shymol','Kunjipennu'],'Sanitha'] },
  { id:'aliyar', name:'Aliyar', spouse:'Ameena', children:['Fasial N A','Regi Moosa','Yoosef N A'] },
  { id:'sherifa', name:'Sherifa', surname:'Cheruva', spouse:'Khadir', children:['Shoujath','Shamsu','Hammed'] },
  { id:'meeran', name:'Meeran', spouse:'Pathumma', children:['Shahini','Nisa','Ansa','Asharaf'] },
  { id:'kochu-muhammed', name:'Kochu Muhammed', spouse:'Pathukutty', children:['Shamla','Sabiya','Iqbal','Nazzer','Aziz'] },
  { id:'ameena-valliyamaayi', name:'Ameena', surname:'Valliyamaayi', spouse:'Bava Kattakayam', children:[] },
  { id:'kunjumbava', name:'Kunjumbava', spouse:'Pathumma', children:['Alikunju','Faisal','Makkar','Muhammed','Salim','Umaiban'] },
]
const members = [
  { id:rootId, name:'My Father', relation:'Family elder', generation:'I', parentId:null, spouse:'Pathumma', birth:'', death:'', location:'', bio:'The root couple of the NMA family tree.', photo:'', details:{} },
]
for (const branch of branches) {
  members.push({ id:branch.id, name:branch.name, surname:branch.surname || '', relation:'Child of My Father & Pathumma', generation:'II', parentId:rootId, spouse:branch.spouse, birth:'', death:'', location:'', bio:'', photo:'', details:{} })
  branch.children.forEach((child, index) => {
    const [name, surname] = Array.isArray(child) ? child : [child, '']
    members.push({ id:`${branch.id}-child-${index+1}`, name, surname, relation:`Child of ${branch.name}`, generation:'III', parentId:branch.id, spouse:'', birth:'', death:'', location:'', bio:'', photo:'', details:{} })
  })
}
export const starterMembers = members
