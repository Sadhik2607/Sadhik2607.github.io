// Each draft is a synthetic test input. IDs refer to the dated source register.
// Expected result is defined independently of the checker under test.
const deskCases = (() => {
  function row(title, draft, measure, metric, value, unit, period, status, corrected, against) {
    const claim = {measure, metric, value, unit, period}
    if (against) claim.against = against
    return {title, draft, claim, status, corrected}
  }
  return [
    row('Wrong milestone', 'In Q3 2026 Calgary issued infill building permits in an average of 12 calendar days.', 'infill','mean',12,'calendar days','Q3 2026','edit','18 calendar days'),
    row('Correct milestone', 'Calgary infill homes averaged 12 calendar days for permission to start construction in Q3 2026.', 'start-infill','mean',12,'calendar days','Q3 2026','match','12 calendar days'),
    row('Different reports', 'In Q3 2026 the average building permit time for infill homes differed by 19 calendar days between Calgary (issuance) and Edmonton (decision), in that order.', 'infill','gap',19,'calendar days','Q3 2026','hold',null,'ed-infill'),
    row('Comparable groups', 'In Q3 2026 the absolute gap in average Calgary building permit issuance between infill and greenfield homes was 16 calendar days.', 'infill','gap',16,'calendar days','Q3 2026','match','16 calendar days','green'),
    row('Percentage', 'In Calgary in Q3 2026, 47% of apartment building safety reviews met the target.', 'apt','within',47,'%','Q3 2026','match','47%'),
    row('Wrong unit', 'In Oct 2026 Winnipeg took an average of 8.8 calendar days to notify a decision for row housing.', 'w-row','mean',8.8,'calendar days','Oct 2026','edit','8.8 business days'),
    row('Wrong quarter', 'In Q1 2026 Edmonton averaged 15 calendar days for greenfield home building permit decisions.', 'ed-gb','mean',15,'calendar days','Q1 2026','edit','15 calendar days'),
    row('Unspecified statistic', 'Vancouver averaged 100 days to process laneway homes in 2025.', 'v-lane','mean',100,'days','2025','hold',null),
    row('Missing target', 'Vancouver had a processing target of 160 days for detached homes in 2025.', 'v-det','target',160,'days','2025','hold',null),
    row('Real zero', 'Calgary reported an average of 0 calendar days for greenfield permission to start construction in Q3 2026.', 'start-green','mean',0,'calendar days','Q3 2026','match','0 calendar days'),
    {title:'Unknown city',draft:'Toronto reported 11 calendar days for infill building permits in Q3 2026.',claim:null,status:'abstain',corrected:null},
    {title:'Missing date',draft:'Calgary issued infill building permits in 18 calendar days on average.',claim:null,status:'abstain',corrected:null}
  ]
})()
if (typeof module !== 'undefined') module.exports = deskCases
