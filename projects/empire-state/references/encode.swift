import AVFoundation
import ImageIO

func encode() throws {
    let args = CommandLine.arguments
    guard args.count == 7, let width = Int(args[2]), let height = Int(args[3]),
          let fps = Int32(args[4]), let count = Int(args[5]), fps > 0, count > 0 else {
        throw EncodingError("Expected frames-directory width height fps count output.mp4")
    }
    let directory = URL(fileURLWithPath: args[1])
    let writer = try AVAssetWriter(outputURL: URL(fileURLWithPath: args[6]), fileType: .mp4)
    writer.shouldOptimizeForNetworkUse = true
    let settings: [String: Any] = [
        AVVideoCodecKey: AVVideoCodecType.h264,
        AVVideoWidthKey: width, AVVideoHeightKey: height,
        AVVideoColorPropertiesKey: [
            AVVideoColorPrimariesKey: AVVideoColorPrimaries_ITU_R_709_2,
            AVVideoTransferFunctionKey: AVVideoTransferFunction_ITU_R_709_2,
            AVVideoYCbCrMatrixKey: AVVideoYCbCrMatrix_ITU_R_709_2
        ],
        AVVideoCompressionPropertiesKey: [
            AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
            AVVideoAverageBitRateKey: 16_000_000,
            AVVideoExpectedSourceFrameRateKey: fps,
            AVVideoMaxKeyFrameIntervalKey: Int(fps) * 2
        ]
    ]
    let input = AVAssetWriterInput(mediaType: .video, outputSettings: settings)
    let adaptor = AVAssetWriterInputPixelBufferAdaptor(assetWriterInput: input,
        sourcePixelBufferAttributes: [
            kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
            kCVPixelBufferWidthKey as String: width, kCVPixelBufferHeightKey as String: height
        ])
    guard writer.canAdd(input) else { throw EncodingError("Unsupported H.264 settings") }
    writer.add(input)
    guard writer.startWriting() else {
        throw writer.error ?? EncodingError("Cannot start H.264 writer")
    }
    writer.startSession(atSourceTime: .zero)
    guard let pool = adaptor.pixelBufferPool else { throw EncodingError("No pixel buffer pool") }
    let colorSpace = CGColorSpace(name: CGColorSpace.itur_709)!
    let layout = CGBitmapInfo.byteOrder32Little.rawValue | CGImageAlphaInfo.premultipliedFirst.rawValue
    for i in 0..<count {
        while !input.isReadyForMoreMediaData {
            guard writer.status == .writing else { throw writer.error ?? EncodingError("Writer stopped") }
            Thread.sleep(forTimeInterval: 0.005)
        }
        try autoreleasepool {
            let url = directory.appendingPathComponent("\(i).png")
            var buffer: CVPixelBuffer?
            guard let source = CGImageSourceCreateWithURL(url as CFURL, nil),
                  let image = CGImageSourceCreateImageAtIndex(source, 0, nil),
                  image.width == width, image.height == height,
                  CVPixelBufferPoolCreatePixelBuffer(nil, pool, &buffer) == kCVReturnSuccess,
                  let pixel = buffer else { throw EncodingError("Cannot load frame \(i)") }
            do {
                CVPixelBufferLockBaseAddress(pixel, [])
                defer { CVPixelBufferUnlockBaseAddress(pixel, []) }
                guard let context = CGContext(data: CVPixelBufferGetBaseAddress(pixel),
                    width: width, height: height, bitsPerComponent: 8,
                    bytesPerRow: CVPixelBufferGetBytesPerRow(pixel), space: colorSpace,
                    bitmapInfo: layout) else { throw EncodingError("Cannot draw frame \(i)") }
                context.draw(image, in: CGRect(x: 0, y: 0, width: width, height: height))
            }
            guard adaptor.append(pixel, withPresentationTime: CMTime(value: Int64(i), timescale: fps))
            else { throw writer.error ?? EncodingError("Cannot append frame \(i)") }
        }
    }
    input.markAsFinished()
    writer.endSession(atSourceTime: CMTime(value: Int64(count), timescale: fps))
    let done = DispatchSemaphore(value: 0)
    writer.finishWriting { done.signal() }
    done.wait()
    guard writer.status == .completed else { throw writer.error ?? EncodingError("Cannot finish MP4") }
}

struct EncodingError: LocalizedError {
    let errorDescription: String?
    init(_ message: String) { errorDescription = message }
}
do { try encode() } catch {
    fputs("\(error as NSError)\n", stderr)
    exit(1)
}
