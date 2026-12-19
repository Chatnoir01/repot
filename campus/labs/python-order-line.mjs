// The same calls are shown to learners and supplied to the Python runner.
const inputs = [[4,3],[9,0],[7,2]];

export const lineTotalCalls = Object.freeze(inputs.map(([price,quantity])=>`total(${price}, ${quantity})`));
export const lineTotalCheck = Object.freeze({
 kind:"python-output",
 suffix:"\nfor p, q in ["+inputs.map(args=>"("+args.join(", ")+")").join(", ")+"]:\n    print(total(p, q))\n",
 expected:inputs.map(([price,quantity])=>price*quantity).join("\n")+"\n"
});
