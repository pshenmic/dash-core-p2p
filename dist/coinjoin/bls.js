import { bls } from 'dash-core-sdk';
// Masternode lists encode v2+ operator keys in modern (basic) form and v1 keys
// in legacy form; CoinJoin dsq/dstx signatures always use the basic scheme.
export function verifyOperatorBasicSignature(operatorPublicKey, signature, messageHash) {
    if (operatorPublicKey.length !== 48 || signature.length !== 96 || messageHash.length !== 32) {
        return false;
    }
    try {
        if (bls.blsVerify(signature, messageHash, operatorPublicKey))
            return true;
    }
    catch { /* try legacy encoding below */ }
    try {
        const basicKey = bls.legacyToBasicPublicKey(operatorPublicKey);
        return bls.blsVerify(signature, messageHash, basicKey);
    }
    catch {
        return false;
    }
}
//# sourceMappingURL=bls.js.map