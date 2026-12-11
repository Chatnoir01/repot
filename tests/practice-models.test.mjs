import test from "node:test";
import assert from "node:assert/strict";
import {
 twoFerModel,diffSquaresModel,rainDropsModel,dartsModel,reverseModel,hammingModel,pangramModel,
 highScoresModel,resistorColorModel,resistorColorDuoModel,collatzModel,bobModel,triangleModel,
 isogramModel,rnaModel,acronymModel,bracketsModel,sumOfMultiplesModel,armstrongModel,perfectModel,
 anagramModel,sqlLikeModel,sqlInModel,sqlOutOfStockModel,sqlBetweenModel,sqlCaseModel,sqlTopModel,
 sqlMaxModel,sqlMinModel,sqlRangeModel,sqlAverageModel,sqlCountLowModel,leapModel
} from "../campus/labs/practice-models.mjs";
import {practiceLabIds} from "../campus/labs/practice-demo.mjs";
import {visualLabFor} from "../campus/labs/visual-engine.mjs";

test("V11 practice labs expose thirty-eight reference models, all registered",()=>{
 assert.equal(practiceLabIds.length,38);
 assert.equal(new Set(practiceLabIds).size,38);
 for(const id of practiceLabIds)assert.ok(visualLabFor(id),id);
 for(const id of ["sql-like","sql-min","js-two-fer","js-collatz","python-bob","python-anagram"])assert.ok(practiceLabIds.includes(id),id);
});

test("string, number and rule models return the documented reference values",()=>{
 assert.equal(twoFerModel(),"One for you, one for me.");
 assert.equal(twoFerModel("Alice"),"One for Alice, one for me.");
 assert.deepEqual(diffSquaresModel(5),{sum:15,sumSquares:55,difference:170});
 assert.equal(rainDropsModel(15).text,"PlingPlang");
 assert.equal(rainDropsModel(7).text,"Plong");
 assert.equal(rainDropsModel(8).text,"8");
 assert.equal(dartsModel(0,0).score,10);
 assert.equal(dartsModel(0,5).score,5);
 assert.equal(dartsModel(4,4).score,1);
 assert.equal(dartsModel(10,10).score,0);
 assert.equal(reverseModel("campus"),"supmac");
 assert.equal(hammingModel("GAGCCTACTAACGGGAT","CATCGTAATGACGGCCT").distance,7);
 assert.equal(pangramModel("The quick brown fox jumps over the lazy dog").pangram,true);
 assert.equal(pangramModel("abc").pangram,false);
 assert.deepEqual(highScoresModel("30, 50, 20, 70"),{latest:70,best:70,top3:[70,50,30]});
 assert.equal(resistorColorModel("rouge").value,2);
 assert.equal(resistorColorDuoModel("marron","rouge").value,12);
 assert.deepEqual(collatzModel(6).sequence,[6,3,10,5,16,8,4,2,1]);
 assert.equal(collatzModel(6).steps,8);
});

test("Python rule models cover silence, yelling, questions and invalid input",()=>{
 assert.equal(bobModel("How are you?").response,"Sure.");
 assert.equal(bobModel("WATCH OUT!").response,"Whoa, chill out!");
 assert.equal(bobModel("WHAT?").response,"Calm down, I know what I'm doing!");
 assert.equal(bobModel("  ").response,"Fine. Be that way!");
 assert.equal(bobModel("Just a phrase.").response,"Whatever.");
 assert.equal(triangleModel(2,2,2).kind,"équilatéral");
 assert.equal(triangleModel(2,2,3).kind,"isocèle");
 assert.equal(triangleModel(3,4,5).kind,"scalène");
 assert.equal(triangleModel(1,2,3).kind,"invalide");
 assert.equal(isogramModel("lumberjacks").isogram,true);
 assert.equal(isogramModel("eleven").isogram,false);
 assert.equal(rnaModel("GATTACA").rna,"CUAAUGU");
 assert.equal(acronymModel("Portable Network Graphics").acronym,"PNG");
 assert.equal(acronymModel("PHP: Hypertext Preprocessor").acronym,"PHP");
 assert.equal(bracketsModel("{[()]}").balanced,true);
 assert.equal(bracketsModel("(]").balanced,false);
 assert.equal(sumOfMultiplesModel(20).sum,78);
 assert.equal(armstrongModel(153).armstrong,true);
 assert.equal(armstrongModel(154).armstrong,false);
 assert.equal(perfectModel(28).kind,"parfait");
 assert.equal(perfectModel(12).kind,"abondant");
 assert.equal(perfectModel(8).kind,"déficient");
 assert.deepEqual(anagramModel("listen",["enlist","inlets","stream"]).matches,["enlist","inlets"]);
 assert.equal(leapModel(1900).result,false);
 assert.equal(leapModel(2000).result,true);
});

test("SQL reference models share one catalogue and match SQL semantics",()=>{
 assert.deepEqual(sqlLikeModel("%a%").map(row=>row.nom),["Clavier","Écran"]);
 assert.deepEqual(sqlLikeModel("C%").map(row=>row.nom),["Clavier"]);
 assert.deepEqual(sqlLikeModel("_ouris").map(row=>row.nom),["Souris"]);
 assert.deepEqual(sqlInModel(["affichage"]).map(row=>row.nom),["Écran"]);
 assert.deepEqual(sqlOutOfStockModel(0).map(row=>row.nom),["Écran"]);
 assert.deepEqual(sqlBetweenModel(3,12).map(row=>row.nom),["Clavier","Souris"]);
 assert.deepEqual(sqlCaseModel(5).map(row=>[row.nom,row.etat]),[["Clavier","confortable"],["Souris","faible"],["Écran","rupture"]]);
 assert.deepEqual(sqlTopModel(2).map(row=>row.nom),["Clavier","Souris"]);
 assert.equal(sqlMaxModel(),12);
 assert.equal(sqlMinModel(),0);
 assert.equal(sqlRangeModel(),12);
 assert.equal(sqlAverageModel(),5);
 assert.equal(sqlCountLowModel(8),2);
});
